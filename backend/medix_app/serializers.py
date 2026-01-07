from rest_framework import serializers
from .models import AdverseEventReport

class AdverseEventReportSerializer(serializers.ModelSerializer):
    masked_patient_id = serializers.SerializerMethodField()

    class Meta:
        model = AdverseEventReport
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'missing_fields', 'risk_level', 'status', 'severity_index', 'confidence_score', 'access_token')

    def get_masked_patient_id(self, obj):
        # GDPR Compliance: Mask all but last 3 chars
        if len(obj.patient_id) > 3:
            return f"***-{obj.patient_id[-3:]}"
        return "***"
