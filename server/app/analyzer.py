import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv
from app.prompts import SYSTEM_PROMPT, build_user_prompt

load_dotenv()

_api_key = os.getenv("GEMINI_API_KEY")
if _api_key:
    genai.configure(api_key=_api_key)

DEFAULT_MODEL = "gemini-3.5-flash-lite"
FALLBACK_MODELS = ("gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-2.5-flash")


def _parse_json_response(raw_text: str) -> dict:
    """Parse JSON safely even if wrapped in markdown code fences."""
    cleaned = raw_text.strip()
    fence_match = re.match(r"^```(?:json)?\s*([\s\S]*?)\s*```$", cleaned)
    if fence_match:
        cleaned = fence_match.group(1).strip()
    return json.loads(cleaned)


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

    prompt = build_user_prompt(resume_text, candidate_context, job_description, parsing_meta)
    contents = (
        [prompt, {"mime_type": image_mime, "data": image_bytes}]
        if image_bytes and image_mime
        else prompt
    )

    preferred = os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
    candidates = list(dict.fromkeys([preferred, *FALLBACK_MODELS]))

    last_err = None
    for model_name in candidates:
        try:
            model = genai.GenerativeModel(
                model_name=model_name,
                system_instruction=SYSTEM_PROMPT,
                generation_config={"response_mime_type": "application/json"},
            )
            response = model.generate_content(contents)
            return _parse_json_response(response.text)
        except Exception as err:
            last_err = err
            msg = str(err).lower()
            if "404" in msg or "not found" in msg or "no longer available" in msg:
                continue
            raise

    raise last_err
