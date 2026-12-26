import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

ROLE_CORPUS = {
    "Software / IT": "python java javascript typescript react node fastapi sql git rest api docker testing debugging backend frontend full stack cloud",
    "Data & Analytics": "sql excel python pandas numpy power bi tableau data analysis statistics visualization dashboard reporting etl machine learning",
    "Cybersecurity": "network security tcp ip linux firewall siem vulnerability assessment soc incident response encryption authentication",
    "Design / UI-UX": "figma wireframe prototype user research ui ux accessibility design system typography responsive layout usability testing",
    "Marketing & Content": "seo sem content writing copywriting social media google analytics campaign email marketing brand growth",
    "Finance & Operations": "accounting financial modeling excel reconciliation audit budgeting forecasting supply chain operations process improvement erp",
    "HR & Recruitment": "recruitment talent acquisition screening interview onboarding employee engagement ats hris payroll coordination",
    "Business & Product (Hybrid)": "business analysis requirements gathering stakeholder communication agile scrum jira product roadmap documentation kpi",
}

STANDARD_SECTIONS = ["education", "experience", "skills", "projects", "summary", "certifications"]


def _tfidf_similarity(text_a: str, text_b: str) -> float:
    """Computes TF-IDF + Cosine Similarity percentage (0-100) safely."""
    if not text_a.strip() or not text_b.strip():
        return 0.0
    try:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        matrix = vectorizer.fit_transform([text_a, text_b])
        score = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
        return round(float(score) * 100, 1)
    except ValueError:
        return 0.0


def compute_jd_match_ml(resume_text: str, job_description: str | None) -> dict | None:
    """Compares resume against job description using TF-IDF & key term overlap."""
    if not job_description or not job_description.strip():
        return None

    similarity = _tfidf_similarity(resume_text, job_description)

    try:
        vec = TfidfVectorizer(stop_words="english", max_features=30)
        vec.fit([job_description])
        jd_terms = set(vec.get_feature_names_out())
    except ValueError:
        jd_terms = set()

    resume_lower = resume_text.lower()
    matched = sorted([t for t in jd_terms if t in resume_lower])
    missing = sorted([t for t in jd_terms if t not in resume_lower])

    return {
        "cosine_similarity_pct": similarity,
        "matched_keywords": matched[:10],
        "missing_keywords": missing[:10],
    }


def rank_role_families_ml(resume_text: str) -> list[dict]:
    """Ranks top 3 matching career families using TF-IDF + Cosine Similarity."""
    if not resume_text.strip():
        return []

    roles = list(ROLE_CORPUS.keys())
    corpus = [resume_text] + list(ROLE_CORPUS.values())

    try:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        matrix = vectorizer.fit_transform(corpus)
        sims = cosine_similarity(matrix[0:1], matrix[1:])[0]
    except ValueError:
        return []

    ranked = sorted(
        [{"family": roles[i], "similarity_pct": round(float(sims[i]) * 100, 1)} for i in range(len(roles))],
        key=lambda x: x["similarity_pct"],
        reverse=True,
    )
    return ranked[:3]


def run_objective_checks(resume_text: str) -> dict:
    """Deterministic NLP/regex checks separate from AI judgment."""
    lower = resume_text.lower()
    has_email = bool(re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", resume_text))
    has_phone = bool(re.search(r"(\+?\d[\d\s\-()]{7,}\d)", resume_text))
    found_sections = [sec.title() for sec in STANDARD_SECTIONS if sec in lower]
    word_count = len(resume_text.split())
    metric_count = len(re.findall(r"\b\d+(?:\.\d+)?%|\$\d+|\b\d+\+", resume_text))

    return {
        "word_count": word_count,
        "has_email": has_email,
        "has_phone": has_phone,
        "detected_sections": found_sections,
        "quantified_metrics_found": metric_count,
    }


def run_ml_pipeline(resume_text: str, job_description: str | None = None) -> dict:
    return {
        "algorithm": "TF-IDF Vectorizer (1-2 ngrams) + Cosine Similarity + Deterministic Regex",
        "objective_checks": run_objective_checks(resume_text),
        "ml_role_ranking": rank_role_families_ml(resume_text),
        "ml_jd_match": compute_jd_match_ml(resume_text, job_description),
    }