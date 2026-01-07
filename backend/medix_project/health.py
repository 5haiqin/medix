from django.http import JsonResponse
import os
import google.generativeai as genai

def health_check(request):
    """
    Checks connectivity to Supabase (Database) and Gemini (AI).
    """
    status_report = {
        "status": "healthy",
        "database": False,
        "ai_service": False,
        "mode": "SQLite (Local) - Safe Mode" 
    }
    
    # 1. Check Database (by making a simple count query)
    try:
        from medix_app.models import AdverseEventReport
        AdverseEventReport.objects.count()
        status_report["database"] = True
    except Exception as e:
        status_report["database_error"] = str(e)

    # 2. Check Gemini AI
    try:
        api_key = os.environ.get("GEMINI_API_KEY")
        if api_key:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-1.5-flash')
            # Very cheap/fast generation check
            response = model.generate_content("Ping")
            if response.text:
                status_report["ai_service"] = True
    except Exception as e:
        status_report["ai_error"] = str(e)
        
    return JsonResponse(status_report)
