import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.parser import extract_text_from_file
from app.ml_engine import run_ml_pipeline

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_reject_invalid_extension():
    with pytest.raises(ValueError, match="Unsupported file type"):
        extract_text_from_file(b"hello", "malware.exe")


def test_reject_oversized_file():
    big_bytes = b"a" * (5 * 1024 * 1024 + 1)
    with pytest.raises(ValueError, match="5MB"):
        extract_text_from_file(big_bytes, "resume.pdf")


def test_ml_pipeline_scores():
    resume = "Built Python FastAPI REST APIs with SQL and React dashboards. Improved speed by 30%. contact@example.com"
    jd = "Looking for a Python developer skilled in FastAPI, SQL, and React."
    result = run_ml_pipeline(resume, jd)

    assert result["objective_checks"]["has_email"] is True
    assert result["objective_checks"]["quantified_metrics_found"] >= 1
    assert result["ml_role_ranking"][0]["family"] == "Software / IT"
    assert result["ml_jd_match"]["cosine_similarity_pct"] > 0


def test_analyze_resume_accepts_image_kwargs(monkeypatch):
    from types import SimpleNamespace
    from app import analyzer

    captured = {}

    class DummyModel:
        def __init__(self, **kwargs):
            pass

        def generate_content(self, contents):
            captured["contents"] = contents
            return SimpleNamespace(text='{"analysis_status": "partial", "overall_readiness_score": 75}')

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(analyzer.genai, "configure", lambda **kwargs: None)
    monkeypatch.setattr(analyzer.genai, "GenerativeModel", DummyModel)

    res = analyzer.analyze_resume(
        "Sample text",
        {"target_role": "Developer"},
        None,
        {"status": "partial", "warnings": []},
        image_bytes=b"fake-image",
        image_mime="image/png",
    )
    assert res["overall_readiness_score"] == 75
    assert isinstance(captured["contents"], list)
    assert captured["contents"][1] == {"mime_type": "image/png", "data": b"fake-image"}