import google.generativeai as genai
import json
import os
from django.conf import settings

def analyze_report(report_data):
    """
    Analyzes the adverse event report using Gemini to identify missing fields and risk level.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Warning: GEMINI_API_KEY not found. Using Naive Fallback.")
        # FALLBACK FOR DEMO: If dose is missing, flag it.
        missing = []
        if not report_data.get('dose_amount'):
            missing.append('dose_amount')
        return {"missing_fields": missing, "risk_level": "Medium"}

    genai.configure(api_key=api_key)
    generation_config = {"response_mime_type": "application/json"}
    model = genai.GenerativeModel('gemini-1.5-flash', generation_config=generation_config)

    prompt = f"""
    Analyze this medical adverse event report. 
    1. Identify critical missing information (specifically 'dose_amount' and 'reaction_start_date').
    2. Assess Risk Level: High, Medium, or Low.
    3. Assign Severity Index: 1 (Mild) to 10 (Critical/Fatal).
    4. Provide a Confidence Score: 0.0 to 1.0 based on data clarity.

    Report Data:
    Drug: {report_data.get('drug_name')}
    Symptoms: {report_data.get('reported_symptoms')}
    Dose: {report_data.get('dose_amount', 'Not provided')}
    Date: {report_data.get('reaction_start_date', 'Not provided')}

    Return ONLY raw JSON:
    {{
        "missing_fields": ["field_name"], 
        "risk_level": "Medium",
        "severity_index": 5,
        "confidence_score": 0.95
    }}
    """

    try:
        response = model.generate_content(prompt)
        content = response.text.replace('```json', '').replace('```', '').strip()
        result = json.loads(content)
        return result
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        # Fallback
        missing = []
        if not report_data.get('dose_amount'):
            missing.append('dose_amount')
        if not report_data.get('reaction_start_date'):
            missing.append('reaction_start_date')
        return {"missing_fields": missing, "risk_level": "Medium"}
