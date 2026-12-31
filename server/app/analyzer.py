import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from app.prompts import SYSTEM_PROMPT, build_user_prompt

load_dotenv()

_api_key = os.getenv("GEMINI_API_KEY")
if _api_key:
    genai.configure(api_key=_api_key)


def analyze_resume(
    resume_text: str,
    candidate_context: dict,
    job_description: str | None,
    parsing_meta: dict,
    image_bytes: bytes | None = None,
    image_mime: str | None = None,
) -> dict:
    """Analyze a resume (text and optional image) with Gemini and return structured JSON."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not configured on the backend server.")
    genai.configure(api_key=api_key)

    model = genai.GenerativeModel(
        model_name="gemini-2.5-flash",
        system_instruction=SYSTEM_PROMPT,
        generation_config={"response_mime_type": "application/json"},
    )
    prompt = build_user_prompt(resume_text, candidate_context, job_description, parsing_meta)

    contents = (
        [prompt, {"mime_type": image_mime, "data": image_bytes}]
        if image_bytes and image_mime
        else prompt
    )
    response = model.generate_content(contents)
    return json.loads(response.text)
