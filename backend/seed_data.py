import requests
import random
import json
from datetime import date, timedelta

API_URL = "http://127.0.0.1:8000/api/reports/"
CHAT_ID = "1495438069"

drugs = ["Lipitor", "Prozac", "Amoxicillin", "Metformin", "Ibuprofen", "Novartis-X", "Entresto", "Cosentyx"]
symptoms = [
    "Severe dizziness and nausea",
    "Mild rash on arms",
    "Shortness of breath",
    "Headache and fatigue",
    "Muscle pain in legs",
    "Elevated heart rate",
    "Swelling of lips",
    "Vision blurriness"
]

def generate_report(i):
    is_action_required = i < 5 # First 5 are Action Required
    
    data = {
        "patient_id": f"PT-{1000+i}",
        "drug_name": random.choice(drugs),
        "reported_symptoms": random.choice(symptoms),
        # Missing fields trigger Action Required in Backend AI
        "dose_amount": None if is_action_required else "500mg",
        "reaction_start_date": None if is_action_required else str(date.today() - timedelta(days=random.randint(0, 7))),
        "telegram_chat_id": CHAT_ID if is_action_required else None
    }
    return data

print(f"Seeding 20 Reports to {API_URL}...")

for i in range(20):
    data = generate_report(i)
    try:
        response = requests.post(API_URL, json=data)
        if response.status_code == 201:
            print(f"[{i+1}/20] Success: {data['drug_name']} ({'Action Required' if not data['dose_amount'] else 'Completed'})")
        else:
            print(f"[{i+1}/20] Failed: {response.text}")
    except Exception as e:
        print(f"[{i+1}/20] Error: {str(e)}")

print("Seeding Complete.")
