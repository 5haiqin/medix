import os
from supabase import create_client, Client

url: str = os.environ.get("SUPABASE_URL")
try:
    # Prioritize Service Role Key for Backend (Bypass RLS)
    service_role_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    anon_key = os.environ.get("SUPABASE_ANON_KEY")
    
    key = service_role_key if service_role_key else anon_key
    
    if not url or not key:
        raise ValueError("Supabase credentials (URL or Key) missing in .env")
        
    supabase: Client = create_client(url, key)
    
    if service_role_key:
        print("✅ Supabase Client initialized with SERVICE ROLE KEY (RLS Bypassed)")
    else:
        print("⚠️ Supabase Client initialized with ANON KEY (RLS Active)")

except Exception as e:
    print(f"WARNING: Supabase Client failed to initialize: {e}")
    print("WARNING: Falling back to SQLite/Native Django ORM (if implemented in views).")
    supabase = None
