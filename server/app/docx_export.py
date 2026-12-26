import io
from docx import Document

def generate_revised_docx(payload: dict) -> bytes:
    doc = Document()
    doc.add_heading("SkilScop-PulseAI — Approved Resume Revisions", level=1)
    doc.add_paragraph(
        "Review and verify every placeholder (such as [add verified metric]) before pasting into your CV."
    )

    summary = payload.get("summary")
    if summary:
        doc.add_heading("Resume Overview", level=2)
        doc.add_paragraph(summary)

    skills = payload.get("skills", [])
    if skills:
        doc.add_heading("Verified Skills Detected", level=2)
        doc.add_paragraph(", ".join(skills))

    edits = payload.get("approved_edits", [])
    doc.add_heading(f"Approved Improvements ({len(edits)})", level=2)
    if not edits:
        doc.add_paragraph("No edits were approved yet.")
    else:
        for edit in edits:
            section = edit.get("section", "General")
            doc.add_heading(f"{section} ({edit.get('priority', 'Medium')})", level=3)
            if edit.get("original_text"):
                doc.add_paragraph(f"Original: {edit['original_text']}")
            doc.add_paragraph(f"Approved Text: {edit.get('suggested_text', '')}")

    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.read()