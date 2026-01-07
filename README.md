# 🏥 MEDIX - AI-Powered Pharmacovigilance System

![Status](https://img.shields.io/badge/Status-Production%20Ready-success) ![AI](https://img.shields.io/badge/AI-Powered-purple) ![License](https://img.shields.io/badge/License-MIT-blue)

> **"Transforming Drug Safety with Artificial Intelligence."**

MEDIX is a next-generation **Pharmacovigilance Dashboard** that automates the detection, analysis, and reporting of Adverse Drug Reactions (ADRs). By leveraging Generative AI, MEDIX reduces the time to process safety reports from days to seconds, ensuring 100% compliance with global regulatory standards like **E2B(R3)**.

---

## 🌟 Key Features

### 🤖 1. AI-Driven Risk Assessment
The core of MEDIX. Every incoming patient report is instantly analyzed by our **AI Engine** to:
*   **Predict Risk Severity** (Critical, Watchlist, Low).
*   **Identify Missing Critical Data** (Batch #, Dosing).
*   **Assign Confidence Scores** to reports (reducing false positives).

### 📊 2. Enterprise Analytics Dashboard
A real-time "Command Center" for drug safety officers.
*   **Global Heatmaps:** Visualize where outbreaks are happening.
*   **Signal Detection:** Auto-flag rising trends in side effects (e.g., "Rash" vs "Metformin").
*   **Compliance Tracking:** Gamified metrics for team efficiency.

### 🌐 3. E2B(R3) Regulatory Compliance
Forget manual XML coding. MEDIX auto-generates perfect **ICH E2B(R3) XML files** ready for submission to regulatory bodies (FDA, EMA) with a single click.

### 📱 4. Multi-Channel Omni-Intake
*   **Web Portal:** "Typeform-style" patient-friendly reporting.
*   **Telegram Bot:** Automated follow-up with patients via chat links to collect missing data securely.

---

## 🛠️ Tech Stack

| Component | Technologies Used |
| :--- | :--- |
| **Frontend** | **React.js** (Vite), **Tailwind CSS** (Styling), **Recharts** (Data Viz), Framer Motion (Animations) |
| **Backend** | **Python Django** (REST Framework), **Supabase** (PostgreSQL Database) |
| **AI Core** | **Large Language Models (LLM)** for NLP Analysis & Triage |
| **Integrations** | **Telegram API** (Bots), **E2B Service** (XML Standards) |
| **DevOps** | **Docker**, **Render** (Cloud Deployment), **Whitenoise** (Static Serving) |

---

## 🚀 Live Demo

### **[Launch Live Project](https://medix-web.onrender.com)** (Example Link)

**Demo Credentials (Admin):**
*   **Email:** `admin@novartis.com`
*   **Password:** `password`

*(Logged in users have access to Global Risk Maps, Patient Intake, and E2B Verification)*

---

## 💻 Local Installation

If you want to run this project on your local machine:

**1. Clone the Repository**
```bash
git clone https://github.com/yourusername/medix.git
cd medix
```

**2. Setup Backend**
```bash
cd backend
pip install -r requirements.txt
python manage.py runserver
```

**3. Setup Frontend**
```bash
cd frontend
npm install
npm run dev
```

**4. Access**
Open `http://localhost:5173` in your browser.

---

## 🏗️ System Architecture

```mermaid
graph LR
    P[Patient/Doctor] -->|Web/Telegram| API[Django REST API]
    API -->|Raw Data| AI[AI Engine]
    AI -->|Risk Score| DB[(Supabase Cloud)]
    DB -->|Real-time| DASH[Admin Dashboard]
    DASH -->|Export| XML[E2B(R3) Report]
    API -.->|Alert| BOT[Telegram Notification]
```

---

## 📄 License
This project is for educational & demonstration purposes.
**Developed by [Your Name] - 2024**
