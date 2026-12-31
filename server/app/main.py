import os
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.parser import extract_text_from_file, download_from_google_drive
from app.analyzer import analyze_resume
from app.pdf_export import generate_pdf_report
from app.docx_export import generate_revised_docx
from app.jobs import search_live_jobs
from app.ml_engine import run_ml_pipeline

limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="SkilScop-PulseAI API", version="2.2.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

FRONTEND_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "FRONTEND_ORIGIN",
        "http://localhost:5173,https://skilscop-pulse.vercel.app",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok", "message": "SkilScop-PulseAI API is running"}


@app.post("/analyze")
@limiter.limit("10/minute")
async def analyze_cv(
    request: Request,
    file: Optional[UploadFile] = File(None),
    drive_url: Optional[str] = Form(None),
    career_stage: Optional[str] = Form("Not specified"),
    target_role: Optional[str] = Form("Not specified"),
    location_preference: Optional[str] = Form("Not specified"),
    experience_level: Optional[str] = Form("Not specified"),
    job_description: Optional[str] = Form(None),
):
    try:
        if file is not None and file.filename:
            file_bytes = await file.read()
            filename = file.filename
        elif drive_url and drive_url.strip():
            file_bytes, filename = download_from_google_drive(drive_url)
        else:
            raise ValueError("Please upload a resume file or provide a Google Drive link.")

        parsed = extract_text_from_file(file_bytes, filename)

        if parsed["status"] == "needs_better_file":
            return {
                "analysis_status": "needs_better_file",
                "overall_readiness_score": None,
                "score_explanation": " ".join(parsed["warnings"]),
            }

        context = {
            "career_stage": career_stage,
            "target_role": target_role,
            "location_preference": location_preference,
            "experience_level": experience_level,
        }
        parsing_meta = {"status": parsed["status"], "warnings": parsed["warnings"]}
        report = analyze_resume(
            parsed["text"],
            context,
            job_description,
            parsing_meta,
            image_bytes=parsed.get("image_bytes"),
            image_mime=parsed.get("image_mime"),
        )
        if parsed["text"]:
            report["ml_insights"] = run_ml_pipeline(parsed["text"], job_description)
        return report

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print("ANALYZE ERROR:", repr(e))
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/export-pdf")
def export_pdf(report: dict):
    pdf_bytes = generate_pdf_report(report)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=skilscop-pulseai-report.pdf"},
    )


@app.post("/export-docx")
def export_docx(payload: dict):
    docx_bytes = generate_revised_docx(payload)
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": "attachment; filename=skilscop-pulseai-revised-notes.docx"},
    )


@app.get("/jobs/search")
def get_live_jobs(
    query: str = Query(""),
    domain: str = Query("Software / IT"),
    job_type: str = Query("all"),
    location: str = Query(""),
    skills: str = Query(""),
):
    return search_live_jobs(
        query=query,
        domain=domain,
        job_type=job_type,
        location=location,
        skills=skills,
    )