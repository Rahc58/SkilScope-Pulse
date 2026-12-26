import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet

def generate_pdf_report(report: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("AI Resume Analyzer — Report", styles["Title"]))
    story.append(Spacer(1, 12))

    score = report.get("overall_readiness_score")
    score_text = f"{score}/100" if score is not None else "Not enough information"
    story.append(Paragraph(f"<b>Readiness Score:</b> {score_text}", styles["Heading2"]))
    story.append(Paragraph(report.get("score_explanation", ""), styles["Normal"]))
    story.append(Spacer(1, 12))

    if report.get("top_five_actions"):
        story.append(Paragraph("Top Priority Actions", styles["Heading2"]))
        for item in report["top_five_actions"]:
            story.append(Paragraph(f"• <b>[{item.get('priority')}]</b> {item.get('action')} — {item.get('reason')}", styles["Normal"]))
        story.append(Spacer(1, 12))

    if report.get("job_family_recommendations"):
        story.append(Paragraph("Recommended Job Families", styles["Heading2"]))
        for job in report["job_family_recommendations"]:
            roles = ", ".join(job.get("example_roles", []))
            story.append(Paragraph(f"• <b>{job.get('family')}</b> ({job.get('confidence')}): {roles}", styles["Normal"]))
        story.append(Spacer(1, 12))

    if report.get("disclaimer"):
        story.append(Paragraph(f"<i>{report['disclaimer']}</i>", styles["Normal"]))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()