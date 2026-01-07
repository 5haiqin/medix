from django.db import models
import uuid

# NOTE: This model is now primarily used for reference/documentation 
# and potentially for migrations if port 5432 was open.
# The actual persistence is handled by Supabase SDK in views.py.
# However, we keep the table name 'medix_app_adverseeventreport' consistent.

class AdverseEventReport(models.Model):
    RISK_LEVEL_CHOICES = [
        ('High', 'High'),
        ('Medium', 'Medium'),
        ('Low', 'Low'),
    ]
    STATUS_CHOICES = [
        ('Action Required', 'Action Required'),
        ('Pending Patient Response', 'Pending Patient Response'),
        ('Completed', 'Completed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    patient_id = models.CharField(max_length=100) # Anonymized ID
    drug_name = models.CharField(max_length=255)
    reported_symptoms = models.TextField()
    missing_fields = models.JSONField(default=list, blank=True)
    dose_amount = models.CharField(max_length=100, null=True, blank=True)
    reaction_start_date = models.DateField(null=True, blank=True)
    
    # AI Assessment
    risk_level = models.CharField(max_length=20, choices=RISK_LEVEL_CHOICES, null=True, blank=True)
    severity_index = models.IntegerField(null=True, blank=True, help_text="1-10 Scale")
    confidence_score = models.FloatField(null=True, blank=True, help_text="AI Confidence 0.0-1.0")
    
    # Security
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Action Required')
    telegram_chat_id = models.CharField(max_length=100, null=True, blank=True)
    access_token = models.UUIDField(default=uuid.uuid4, editable=False) # One-time token
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.drug_name} - {self.patient_id} ({self.status})"
