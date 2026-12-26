import io
import os
import fitz  # PyMuPDF
from docx import Document
from PIL import Image
import pytesseract

# Default Windows Tesseract path (if installed via UB-Mannheim)
DEFAULT_TESSERACT = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
if os.path.exists(DEFAULT_TESSERACT):
    pytesseract.pytesseract.tesseract_cmd = DEFAULT_TESSERACT

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


def _ocr_pdf_page(page) -> tuple[str, str | None]:
    """Renders an image-only PDF page and extracts text via Tesseract OCR."""
    try:
        pix = page.get_pixmap(dpi=200)
        img = Image.open(io.BytesIO(pix.tobytes("png")))
        ocr_text = pytesseract.image_to_string(img).strip()
        if ocr_text:
            return ocr_text, "OCR was used on a scanned page; please verify extracted text."
        return "", "Scanned page contained no readable text."
    except Exception:
        return "", "Scanned/image-only page detected (Tesseract OCR not available)."


def extract_text_from_file(file_bytes: bytes, filename: str) -> dict:
    """Extracts text from PDF or DOCX (with OCR fallback) and returns text + metadata."""
    if len(file_bytes) > MAX_FILE_SIZE:
        raise ValueError("File exceeds 5MB limit.")

    ext = filename.lower().split(".")[-1]
    text = ""
    warnings = []

    if ext == "pdf":
        try:
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            for page_num, page in enumerate(doc, start=1):
                page_text = page.get_text("text")
                if not page_text.strip():
                    ocr_text, ocr_note = _ocr_pdf_page(page)
                    if ocr_note:
                        warnings.append(f"Page {page_num}: {ocr_note}")
                    text += ocr_text + "\n"
                else:
                    text += page_text + "\n"
        except Exception:
            raise ValueError("Could not read PDF. It may be corrupted or password-protected.")

    elif ext == "docx":
        try:
            doc = Document(io.BytesIO(file_bytes))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            text = "\n".join(paragraphs)
        except Exception:
            raise ValueError("Could not read DOCX file. It may be corrupted.")
    else:
        raise ValueError("Unsupported file type. Please upload a PDF or DOCX.")

    if not text.strip():
        return {
            "text": "",
            "status": "needs_better_file",
            "warnings": warnings or ["No selectable text found. Please upload a clearer PDF or DOCX."],
        }

    return {
        "text": text.strip(),
        "status": "partial" if warnings else "complete",
        "warnings": warnings,
    }