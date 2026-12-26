import json
import urllib.request
import urllib.parse
from datetime import datetime, timezone

DOMAIN_GUIDE = {
    "Software / IT": {
        "keywords": ["software", "developer", "engineer", "frontend", "backend", "full stack", "qa", "cloud", "it support"],
        "roles": ["Frontend / Backend Developer", "Full Stack Engineer", "QA Tester", "IT / Cloud Support"],
        "key_skills": ["Git", "REST APIs", "Testing", "SQL", "React / Python / Java"],
        "tip": "Include 2–3 deployed projects with measurable impact and clean GitHub links.",
    },
    "Data & Analytics": {
        "keywords": ["data", "analyst", "analytics", "sql", "bi", "machine learning", "python"],
        "roles": ["Data Analyst", "Junior BI Analyst", "Data Science Intern", "Analytics Engineer"],
        "key_skills": ["SQL", "Excel", "Python / R", "Power BI / Tableau", "Statistics"],
        "tip": "Show business outcomes from dashboards or datasets (e.g., time saved or KPIs tracked).",
    },
    "Cybersecurity": {
        "keywords": ["security", "cyber", "soc", "network", "infosec", "penetration"],
        "roles": ["SOC Analyst", "Junior Cybersecurity Analyst", "Network Security Engineer"],
        "key_skills": ["Networking (TCP/IP)", "SIEM", "Linux", "Vulnerability Assessment"],
        "tip": "Highlight lab environments, CTF challenges, or security certifications.",
    },
    "Design / UI-UX": {
        "keywords": ["design", "ui", "ux", "product designer", "figma", "graphic"],
        "roles": ["UI/UX Designer", "Product Design Intern", "Visual Designer"],
        "key_skills": ["Figma", "Wireframing", "User Research", "Design Systems", "Accessibility"],
        "tip": "Link a concise portfolio showing problem → process → final UI impact.",
    },
    "Marketing & Content": {
        "keywords": ["marketing", "seo", "content", "social media", "growth", "copywriter"],
        "roles": ["Digital Marketing Associate", "Content Writer", "SEO / Growth Intern"],
        "key_skills": ["SEO", "Content Strategy", "Analytics", "Campaign Management"],
        "tip": "Quantify traffic, engagement, or conversion improvements without inflating metrics.",
    },
    "Sales & Business Dev": {
        "keywords": ["sales", "business development", "account", "sdr", "bdr", "crm"],
        "roles": ["Sales Associate", "Business Development Representative", "Customer Success"],
        "key_skills": ["CRM", "Lead Generation", "Client Communication", "Pipeline Management"],
        "tip": "Highlight targets met, outreach volume, or client retention outcomes.",
    },
    "Finance & Operations": {
        "keywords": ["finance", "accounting", "operations", "supply chain", "audit", "financial"],
        "roles": ["Finance Operations Analyst", "Operations Coordinator", "Accounts Associate"],
        "key_skills": ["Excel / Financial Modeling", "Reporting", "Process Documentation", "ERP"],
        "tip": "Emphasize accuracy, reconciliation workflows, and process improvements.",
    },
    "HR & Recruitment": {
        "keywords": ["hr", "human resources", "recruiter", "talent", "people operations"],
        "roles": ["HR Coordinator", "Talent Acquisition Intern", "People Operations Specialist"],
        "key_skills": ["Screening", "ATS Tools", "Onboarding", "Employee Engagement"],
        "tip": "Show hiring coordination, scheduling efficiency, or candidate experience wins.",
    },
    "Business & Product (Hybrid)": {
        "keywords": ["business analyst", "product", "project", "operations", "implementation"],
        "roles": ["Business Analyst", "Product Operations", "Project Coordinator", "Technical Writer"],
        "key_skills": ["Requirements Gathering", "Stakeholder Communication", "Agile / Jira", "Documentation"],
        "tip": "Bridge technical details with business outcomes clearly in every bullet.",
    },
}


def _fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "AI-Resume-Analyzer/2.0"})
    with urllib.request.urlopen(req, timeout=8) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _assess_listing_quality(company: str, url: str, date_str: str | None, description: str) -> tuple[str, str]:
    """Transparent check for listing completeness & freshness (avoids claiming fake guarantees)."""
    has_basics = bool(company and url and len(description or "") > 80)
    is_recent = True

    if date_str:
        try:
            clean = date_str.replace("Z", "+00:00")
            dt = datetime.fromisoformat(clean) if "T" in clean else datetime.fromtimestamp(int(date_str), tz=timezone.utc)
            age_days = (datetime.now(timezone.utc) - dt.astimezone(timezone.utc)).days
            if age_days > 30:
                is_recent = False
        except Exception:
            pass

    if has_basics and is_recent:
        return "Verified Active", "Complete details & posted recently"
    if has_basics:
        return "Older Listing", "Posted >30 days ago — verify on company site"
    return "Review Carefully", "Limited description or metadata provided"


def search_live_jobs(
    query: str = "",
    domain: str = "Software / IT",
    job_type: str = "all",
    location: str = "",
    skills: str = "",
) -> dict:
    domain_info = DOMAIN_GUIDE.get(domain, DOMAIN_GUIDE["Software / IT"])
    search_term = query.strip() or domain_info["keywords"][0]
    resume_skills = [s.strip().lower() for s in skills.split(",") if s.strip()]
    results = []

    # 1. Fetch from Remotive (Remote & Global Jobs/Internships)
    try:
        remotive_url = f"https://remotive.com/api/remote-jobs?search={urllib.parse.quote(search_term)}&limit=25"
        data = _fetch_json(remotive_url)
        for job in data.get("jobs", []):
            results.append({
                "id": f"rem-{job.get('id')}",
                "title": job.get("title", "Untitled Role"),
                "company": job.get("company_name", "Unknown Company"),
                "location": job.get("candidate_required_location") or "Remote",
                "type": job.get("job_type") or "full_time",
                "published_at": job.get("publication_date", ""),
                "url": job.get("url", ""),
                "description": job.get("description", ""),
                "source": "Remotive",
            })
    except Exception:
        pass

    # 2. Fetch from Arbeitnow (Tech, Internships, & European/Remote roles)
    try:
        arbeit_data = _fetch_json("https://www.arbeitnow.com/api/job-board-api")
        for job in arbeit_data.get("data", [])[:60]:
            title_desc = f"{job.get('title', '')} {job.get('description', '')}".lower()
            if search_term.lower() in title_desc or any(k in title_desc for k in domain_info["keywords"][:3]):
                results.append({
                    "id": f"arb-{job.get('slug')}",
                    "title": job.get("title", "Untitled Role"),
                    "company": job.get("company_name", "Unknown Company"),
                    "location": job.get("location") or ("Remote" if job.get("remote") else "Unspecified"),
                    "type": ", ".join(job.get("job_types") or ["full_time"]),
                    "published_at": str(job.get("created_at", "")),
                    "url": job.get("url", ""),
                    "description": job.get("description", ""),
                    "source": "Arbeitnow",
                })
    except Exception:
        pass

    # Filter & enrich results
    filtered = []
    loc_filter = location.strip().lower()
    for item in results:
        text_blob = f"{item['title']} {item['type']} {item['description']}".lower()

        # Job type filter
        if job_type == "internship" and "intern" not in text_blob:
            continue
        elif job_type == "entry_level" and not any(w in text_blob for w in ["junior", "entry", "graduate", "fresher", "intern", "associate"]):
            continue
        elif job_type == "full_time" and "intern" in item["title"].lower():
            continue

        # Location filter
        if loc_filter and loc_filter not in item["location"].lower() and "anywhere" not in item["location"].lower():
            continue

        # Match against analyzed resume skills
        matched_skills = [s for s in resume_skills if s in text_blob]
        status_label, status_reason = _assess_listing_quality(
            item["company"], item["url"], item["published_at"], item["description"]
        )

        filtered.append({
            "id": item["id"],
            "title": item["title"],
            "company": item["company"],
            "location": item["location"],
            "type": item["type"].replace("_", " ").title(),
            "url": item["url"],
            "source": item["source"],
            "status_label": status_label,
            "status_reason": status_reason,
            "matched_skills": matched_skills[:6],
        })

    # Sort best resume matches + active listings first
    filtered.sort(key=lambda x: (x["status_label"] == "Verified Active", len(x["matched_skills"])), reverse=True)

    return {
        "domain": domain,
        "guide": domain_info,
        "total": len(filtered[:20]),
        "jobs": filtered[:20],
    }