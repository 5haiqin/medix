import requests
import os

TOKEN = "8147921777:AAFkmbYgUmpJReLd1Hjg0rgvXk0mqdGJnrM"
CHAT_ID = "1495438069"
MESSAGE = "✅ MEDIX SYSTEM CHECK: Telegram Notification Service is ONLINE. This is a verification test."

url = f"https://api.telegram.org/bot{TOKEN}/sendMessage"
payload = {"chat_id": CHAT_ID, "text": MESSAGE}

try:
    response = requests.post(url, json=payload)
    if response.status_code == 200:
        print("SUCCESS: Telegram message sent.")
    else:
        print(f"FAILED: Telegram API Error {response.status_code}: {response.text}")
except Exception as e:
    print(f"FAILED: Connection Error: {e}")
