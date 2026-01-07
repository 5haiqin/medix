from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.http import HttpResponse
from .models import AdverseEventReport
from .serializers import AdverseEventReportSerializer
from .ai_service import analyze_report
from .telegram_bot import send_patient_notification
from .compliance_service import E2BComplianceService
from .supabase_client import supabase
import uuid
from datetime import datetime

class AdverseEventReportViewSet(viewsets.ViewSet):
    """
    A ViewSet that interacts directly with Supabase via the Python SDK,
    bypassing the blocked Port 5432 and Django ORM persistence.
    """

    def list(self, request):
        try:
            if not supabase:
                # Fallback to Django ORM (SQLite)
                queryset = AdverseEventReport.objects.all().order_by('-created_at')
                serializer = AdverseEventReportSerializer(queryset, many=True)
                data = serializer.data
                # Mock Doctor Assignment
                for i, item in enumerate(data):
                     if 'doctor_id' not in item: # Field might not exist in model/serializer
                         item['doctor_id'] = 'DOC-001' if i % 2 == 0 else 'UNASSIGNED'
                
                # Role Filter
                role = request.query_params.get('role')
                doctor_id = request.query_params.get('doctor_id')
                if role == 'doctor' and doctor_id:
                    data = [item for item in data if item.get('doctor_id') == doctor_id]
                return Response(data)

            # Fetch all reports from Cloud
            response = supabase.table('medix_app_adverseeventreport').select("*").order('created_at', desc=True).execute()
            data = response.data
            # Mask PII manually since we are not using the Serializer with model instance
            # SIMULATION: Assign Doctor ID to every 2nd report to enable Doctor Portal View
            for i, item in enumerate(data):
                pid = item.get('patient_id', '')
                item['masked_patient_id'] = f"***-{pid[-3:]}" if len(pid) > 3 else "***"
                
                # Mock Assignment: Assign even-indexed reports to 'DOC-001'
                if 'doctor_id' not in item:
                    item['doctor_id'] = 'DOC-001' if i % 2 == 0 else 'UNASSIGNED'

            # Role-Based Filtering
            role = request.query_params.get('role')
            doctor_id = request.query_params.get('doctor_id')

            if role == 'doctor' and doctor_id:
                # Filter: Only show reports assigned to this doctor
                data = [item for item in data if item.get('doctor_id') == doctor_id]

            return Response(data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def retrieve(self, request, pk=None):
        try:
            if not supabase:
                # Fallback ORM
                try:
                    instance = AdverseEventReport.objects.get(pk=pk)
                    serializer = AdverseEventReportSerializer(instance)
                    return Response(serializer.data)
                except AdverseEventReport.DoesNotExist:
                    return Response(status=status.HTTP_404_NOT_FOUND)

            response = supabase.table('medix_app_adverseeventreport').select("*").eq('id', pk).execute()
            if not response.data:
                return Response(status=status.HTTP_404_NOT_FOUND)
            
            item = response.data[0]
            pid = item.get('patient_id', '')
            item['masked_patient_id'] = f"***-{pid[-3:]}" if len(pid) > 3 else "***"
            return Response(item)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def create(self, request):
        # 1. Prepare Data
        data = request.data.copy()
        
        # Helper to safely generated UUID/Dates if strictly needed, 
        # but Supabase can handle defaults if schema allows.
        # We will generate them here to be safe and consistent.
        if 'id' not in data:
            data['id'] = str(uuid.uuid4())
        if 'access_token' not in data:
            data['access_token'] = str(uuid.uuid4())
        if 'created_at' not in data:
            data['created_at'] = datetime.now().isoformat()
        if 'missing_fields' not in data:
            data['missing_fields'] = []

        # 2. AI Analysis
        data_to_analyze = {
            'drug_name': data.get('drug_name'),
            'reported_symptoms': data.get('reported_symptoms'),
            'dose_amount': data.get('dose_amount'), 
            'reaction_start_date': data.get('reaction_start_date')
        }
        
        analysis = analyze_report(data_to_analyze)
        
        data['missing_fields'] = analysis.get('missing_fields', [])
        data['risk_level'] = analysis.get('risk_level', 'Low')
        data['severity_index'] = analysis.get('severity_index', 0)
        data['confidence_score'] = analysis.get('confidence_score', 0.0)
        
        # 3. Status Logic
        if data['missing_fields']:
            data['status'] = 'Action Required'
        else:
            data['status'] = 'Completed'

        # 4. Insert (Cloud or Local)
        try:
            if not supabase:
                # Fallback ORM
                # We need to map data dict to model fields.
                # Warning: Validation skipped for speed in this fallback, assuming trusted input or basic types.
                # Ideally use serializer.save(), but we have calculated fields.
                report = AdverseEventReport.objects.create(
                    id=data['id'],
                    patient_id=data.get('patient_id', 'Unknown'),
                    drug_name=data['drug_name'],
                    reported_symptoms=data['reported_symptoms'],
                    missing_fields=data['missing_fields'],
                    dose_amount=data.get('dose_amount'),
                    reaction_start_date=data.get('reaction_start_date') if data.get('reaction_start_date') else None,
                    risk_level=data['risk_level'],
                    severity_index=data['severity_index'],
                    confidence_score=data['confidence_score'],
                    status=data['status'],
                    telegram_chat_id=data.get('telegram_chat_id'),
                    access_token=data['access_token'],
                    created_at=data['created_at']
                )
                created_record = AdverseEventReportSerializer(report).data
                # Emulate response structure if needed or just proceed
            else:
                response = supabase.table('medix_app_adverseeventreport').insert(data).execute()
                created_record = response.data[0]
            
            # 5. Telegram Notification
            chat_id = data.get('telegram_chat_id')
            if data['status'] == 'Action Required' and chat_id:
                # FIX: Send 'id' (PK) instead of 'access_token' so the Frontend can fetch it via /api/reports/:id
                # In a real prod app, you should create a view to lookup via access_token for security.
                # For this demo, we use the ID directly.
                send_patient_notification(chat_id, data['id'], data['drug_name'])
                
                # Update status to Pending
                if not supabase:
                    report = AdverseEventReport.objects.get(id=created_record['id'])
                    report.status = 'Pending Patient Response'
                    report.save()
                else:
                    update_data = {'status': 'Pending Patient Response'}
                    supabase.table('medix_app_adverseeventreport').update(update_data).eq('id', created_record['id']).execute()
                created_record['status'] = 'Pending Patient Response'

            return Response(created_record, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({"error": f"Supabase Insert Failed: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

    def partial_update(self, request, pk=None):
        # Used by the Patient Form to update missing fields
        try:
            updates = request.data
            
            if not supabase:
                try:
                    report = AdverseEventReport.objects.get(id=pk)
                    # Apply updates
                    for key, value in updates.items():
                        setattr(report, key, value)
                    report.save()
                    
                    updated_record = AdverseEventReportSerializer(report).data
                    
                    # Check completion logic
                    if updated_record.get('status') == 'Pending Patient Response':
                        missing = updated_record.get('missing_fields', [])
                        still_missing = [field for field in missing if not updated_record.get(field)]
                        
                        if not still_missing:
                            report.status = 'Completed'
                            report.missing_fields = []
                            report.save()
                            updated_record = AdverseEventReportSerializer(report).data
                    return Response(updated_record)
                except AdverseEventReport.DoesNotExist:
                    return Response(status=status.HTTP_404_NOT_FOUND)

            # Fetch existing to check missing fields
            existing_response = supabase.table('medix_app_adverseeventreport').select("*").eq('id', pk).execute()
            if not existing_response.data:
                return Response(status=status.HTTP_404_NOT_FOUND)
            
            existing = existing_response.data[0]
            
            # Merge updates
            # Perform update
            update_response = supabase.table('medix_app_adverseeventreport').update(updates).eq('id', pk).execute()
            updated_record = update_response.data[0]

            # Check completion logic
            if updated_record.get('status') == 'Pending Patient Response':
                missing = updated_record.get('missing_fields', [])
                still_missing = [field for field in missing if not updated_record.get(field)]
                
                if not still_missing:
                   final_update = {'status': 'Completed', 'missing_fields': []}
                   final_res = supabase.table('medix_app_adverseeventreport').update(final_update).eq('id', pk).execute()
                   updated_record = final_res.data[0]

            return Response(updated_record)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def download_xml(self, request, pk=None):
        # We need to reconstruct a 'pseudo-model' for the service
        try:
            if not supabase:
                # Fallback to Django ORM (SQLite)
                try:
                    instance = AdverseEventReport.objects.get(pk=pk)
                    # Convert model instance to compatible object
                    data = AdverseEventReportSerializer(instance).data
                except AdverseEventReport.DoesNotExist:
                     return Response(status=status.HTTP_404_NOT_FOUND)
            else:
                response = supabase.table('medix_app_adverseeventreport').select("*").eq('id', pk).execute()
                if not response.data:
                    return Response(status=status.HTTP_404_NOT_FOUND)
                data = response.data[0]

            # Convert dict to object for compatibility with E2B service
            class ReportObj:
                def __init__(self, **entries):
                    self.__dict__.update(entries)
            
            report = ReportObj(**data)
            
            xml_content = E2BComplianceService.generate_r3_xml(report)
            response = HttpResponse(xml_content, content_type='application/xml')
            response['Content-Disposition'] = f'attachment; filename="E2B_R3_{report.id}.xml"'
            return response
        except Exception as e:
             return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
