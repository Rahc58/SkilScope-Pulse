import os
import json
from datetime import datetime, timezone
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy.orm import Session
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.parser import extract_text_from_file
from app.analyzer import analyze_resume
from app.pdf_export import generate_pdf_report
from app.docx_export import generate_revised_docx
from app.jobs import search_live_jobs
from app.ml_engine import run_ml_pipeline
from app.database import init_db, get_db, User, ConsentRecord, Analysis
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    get_optional_user,
)

init_db()

limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="SkilScop-PulseAI API", version="2.2.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    save_history_consent: bool = True


class LoginRequest(BaseModel):
    email: str
    password: str


class ConsentRequest(BaseModel):
    save_history_consent: bool


def _get_user_consent(db: Session, user_id: int) -> bool:
    record = db.query(ConsentRecord).filter(ConsentRecord.user_id == user_id).first()
    return record.save_history_consent if record else False


@app.get("/health")
def health_check():
    return {"status": "ok", "message": "SkilScop-PulseAI API is running"}


# ---------------- AUTH & CONSENT ---------------- #

@app.post("/auth/signup")
@limiter.limit("10/minute")
def signup(request: Request, payload: SignupRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    user = User(
        name=payload.name.strip() or email.split("@")[0],
        email=email,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    consent = ConsentRecord(user_id=user.id, save_history_consent=payload.save_history_consent)
    db.add(consent)
    db.commit()

    return {
        "token": create_access_token(user.id),
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "save_history_consent": payload.save_history_consent,
        },
    }


@app.post("/auth/login")
@limiter.limit("15/minute")
def login(request: Request, payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    return {
        "token": create_access_token(user.id),
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "save_history_consent": _get_user_consent(db, user.id),
        },
    }


@app.get("/auth/me")
def get_me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "save_history_consent": _get_user_consent(db, user.id),
    }


@app.patch("/auth/consent")
def update_consent(
    payload: ConsentRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.query(ConsentRecord).filter(ConsentRecord.user_id == user.id).first()
    if not record:
        record = ConsentRecord(user_id=user.id, save_history_consent=payload.save_history_consent)
        db.add(record)
    else:
        record.save_history_consent = payload.save_history_consent
        record.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"save_history_consent": record.save_history_consent}


# ---------------- HISTORY ---------------- #

@app.get("/history")
def list_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Analysis)
        .filter(Analysis.user_id == user.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "fileName": r.file_name,
            "targetRole": r.target_role,
            "score": r.overall_score,
            "date": r.created_at.strftime("%Y-%m-%d %H:%M"),
            "report": json.loads(r.report_json),
        }
        for r in rows
    ]


@app.delete("/history/{analysis_id}")
def delete_history_item(
    analysis_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(Analysis).filter(Analysis.id == analysis_id, Analysis.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Analysis record not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True}


@app.delete("/history")
def clear_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Analysis).filter(Analysis.user_id == user.id).delete()
    db.commit()
    return {"cleared": True}


# ---------------- ANALYZE & EXPORTS ---------------- #

@app.post("/analyze")
@limiter.limit("10/minute")
async def analyze_cv(
    request: Request,
    file: UploadFile = File(...),
    career_stage: Optional[str] = Form("Not specified"),
    target_role: Optional[str] = Form("Not specified"),
    location_preference: Optional[str] = Form("Not specified"),
    experience_level: Optional[str] = Form("Not specified"),
    job_description: Optional[str] = Form(None),
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    try:
        file_bytes = await file.read()
        parsed = extract_text_from_file(file_bytes, file.filename)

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
        report = analyze_resume(parsed["text"], context, job_description, parsing_meta)
        report["ml_insights"] = run_ml_pipeline(parsed["text"], job_description)

        if user and _get_user_consent(db, user.id):
            record = Analysis(
                user_id=user.id,
                file_name=file.filename or "resume",
                target_role=target_role if target_role and target_role != "Not specified" else "General",
                overall_score=report.get("overall_readiness_score"),
                report_json=json.dumps(report),
            )
            db.add(record)
            db.commit()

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