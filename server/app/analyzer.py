import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from app.prompts import SYSTEM_PROMPT, build_user_prompt

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def analyze_resume(resume_text: str, candidate_context: dict, job_description: str | None, parsing_meta: dict) -> dict:
    model = genai.GenerativeModel(
        model_name="gemini-3.5-flash-lite",
        system_instruction=SYSTEM_PROMPT,
        generation_config={"response_mime_type": "application/json"}
    )
    prompt = build_user_prompt(resume_text, candidate_context, job_description, parsing_meta)
    response = model.generate_content(prompt)
    return json.loads(response.text)