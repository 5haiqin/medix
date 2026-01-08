import os
import django
import sys
from datetime import datetime

# Setup Django Environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medix_project.settings')
django.setup()

from medix_app.models import AdverseEventReport
from medix_app.views import send_patient_notification

def trigger_demo_case():
    print(">>> Creating Dummy High-Risk Case...")
    
    # 1. Create a Realistic High-Risk Report
    report = AdverseEventReport.objects.create(
        patient_id="PT-DEMO-999",
        drug_name="Ozempic",
        dose_amount="1mg",
        reported_symptoms="Severe abdominal pain, vomiting, signs of pancreatitis.",
        reaction_start_date=datetime.now().date(),
        risk_level="High",
        severity_index=9, # Scale 1-10
        confidence_score=0.92,
        status="Action Required",
        telegram_chat_id="1495438069"  # User's Real ID
    )
    
    print(f">>> Case #{report.id} Created in Database.")

    # 2. Trigger Telegram Notification
    print(">>> Sending Telegram Alert...")
    # Matches the signature in views.py: (chat_id, report_id, drug_name)
    send_patient_notification(report.telegram_chat_id, report.id, report.drug_name)
    
    print(">>> NOTIFICATION SENT SUCCESSFULLY.")

if __name__ == "__main__":
    trigger_demo_case()
