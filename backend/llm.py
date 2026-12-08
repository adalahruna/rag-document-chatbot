import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(api_key=os.environ["LLM_API_KEY"])

def tanya(sistem: str, pengguna: str) -> tuple[str, int]:
    model_name = os.environ.get("LLM_MODEL", "gemini-3.5-flash-lite")
    
    respons = client.models.generate_content(
        model=model_name,
        contents=pengguna,
        config=types.GenerateContentConfig(
            system_instruction=sistem,
            temperature=0.1,
        )
    )
    teks = respons.text or ""
    token = respons.usage_metadata.total_token_count if respons.usage_metadata else 0
    return teks, token
