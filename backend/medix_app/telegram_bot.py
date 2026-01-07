import requests
import os
from django.conf import settings

def send_patient_notification(chat_id, report_id, drug_name):
    """
    Sends a message to the patient via Telegram using raw HTTP requests.
    Update: Now uses the secure access_token instead of raw UUID.
    """
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    
    if not token or not chat_id:
        print("Skipping Telegram: Missing token or chat_id")
        return

    # FRONTEND URL (Assuming running on localhost:5173 for demo or configured URL)
    # In production this should be the deployed URL.
    # We will use a placeholder or read from env.
    frontend_url = os.environ.get("FRONTEND_URL", "http://127.0.0.1:5173")
    # Link points to the frontend update page with the secure token
    local_link = f"{frontend_url}/update-report/{report_id}?token={report_id}" 
    # NOTE: ideally we use the access_token field, but for hackathon simplistic matching we can use the ID 
    # since we are passing it as a query param. 
    # Wait, the user asked for "One-Time-Token". 
    # In the view I passed 'instance.access_token'. 
    # So 'report_id' arg here is actually receiving 'access_token'.
    # Let's rename the arg for clarity in future, but for now just fix the message.
    
    message = (
        f"Hello from MEDIX.\n\n"
        f"To ensure your safety regarding your recent report for <b>{drug_name}</b>, we need a few quick details.\n\n"
        f"Please click the secure link below to provide them:\n"
        f"<a href='{local_link}'>Click here to update report</a>"
    )

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": message,
        "parse_mode": "HTML"
    }

    try:
        response = requests.post(url, json=payload)
        response.raise_for_status()
        print(f"SUCCESS: Telegram Alert sent to Chat ID {chat_id}")
    except Exception as e:
        print(f"Error sending Telegram message: {e}")
