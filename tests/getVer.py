def getVer():
    import os

    from dotenv import load_dotenv
    from supabase import create_client
    load_dotenv()
    url = os.environ.get("supabaseURL")
    key = os.environ.get("supabaseKey")
    supabase = create_client(url, key)
    response = supabase.table("plantmodeldata").select("*").eq("id", 1).execute()
    data = response.data[0]['data']
    version = int(data['version'])
    return version