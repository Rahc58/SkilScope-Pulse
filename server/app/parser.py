import io
import os
import re
import urllib.request
import urllib.parse
import fitz  # PyMuPDF
from docx import Document
from PIL import Image
import pytesseract

# Default Windows Tesseract path (if installed via UB-Mannheim)
DEFAULT_TESSERACT = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
if os.path.exists(DEFAULT_TESSERACT):
    pytesseract.pytesseract.tesseract_cmd = DEFAULT_TESSERACT

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

IMAGE_MIME_MAP = {
    "png": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "webp": "image/webp",
}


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


def download_from_google_drive(drive_url: str) -> tuple[bytes, str]:
    """Validates a Google Drive / Docs share link and downloads up to 5MB safely."""
    parsed_url = urllib.parse.urlparse(drive_url.strip())
    if parsed_url.scheme != "https" or parsed_url.netloc not in {
        "drive.google.com",
        "docs.google.com",
    }:
        raise ValueError("Please provide a valid https://drive.google.com or docs.google.com link.")

    file_id_match = re.search(r"/d/([a-zA-Z0-9_-]+)", parsed_url.path)
    if not file_id_match:
        qs = urllib.parse.parse_qs(parsed_url.query)
        file_id = qs.get("id", [None])[0]
    else:
        file_id = file_id_match.group(1)

    if not file_id:
        raise ValueError("Could not find a Google Drive file ID in that link.")

    if parsed_url.netloc == "docs.google.com" and "/document/" in parsed_url.path:
        download_url = f"https://docs.google.com/document/d/{file_id}/export?format=pdf"
    else:
        download_url = f"https://drive.google.com/uc?export=download&id={file_id}"

    req = urllib.request.Request(download_url, headers={"User-Agent": "SkilScop-PulseAI/2.2"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            content_type = (resp.headers.get("Content-Type") or "").lower()
            chunks = []
            total = 0
            while True:
                chunk = resp.read(64 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > MAX_FILE_SIZE:
                    raise ValueError("Google Drive file exceeds the 5MB limit.")
                chunks.append(chunk)
            raw = b"".join(chunks)
    except ValueError:
        raise
    except Exception:
        raise ValueError(
            "Could not download from Google Drive. Make sure sharing is set to 'Anyone with the link'."
        )

    if "text/html" in content_type or raw[:15].lstrip().startswith(b"<!DOCTYPE"):
        raise ValueError(
            "Google Drive returned a login/HTML page. Set sharing to 'Anyone with the link' or upload from your device."
        )

    # Infer filename extension from magic bytes or content-type
    if raw[:4] == b"%PDF" or "pdf" in content_type:
        filename = f"drive-{file_id[:8]}.pdf"
    elif raw[:2] == b"PK" or "wordprocessingml" in content_type:
        filename = f"drive-{file_id[:8]}.docx"
    elif raw[:8] == b"\x89PNG\r\n\x1a\n" or "png" in content_type:
        filename = f"drive-{file_id[:8]}.png"
    elif raw[:2] == b"\xff\xd8" or "jpeg" in content_type or "jpg" in content_type:
        filename = f"drive-{file_id[:8]}.jpg"
    elif raw[:4] == b"RIFF" and b"WEBP" in raw[:12]:
        filename = f"drive-{file_id[:8]}.webp"
    else:
        raise ValueError("Google Drive file must be a PDF, DOCX, PNG, JPG, or WEBP.")

    return raw, filename


def extract_text_from_file(file_bytes: bytes, filename: str) -> dict:
    """Extracts text from PDF, DOCX, or Resume Photo and returns text + metadata."""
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

    elif ext in IMAGE_MIME_MAP:
        try:
            img = Image.open(io.BytesIO(file_bytes))
            img.verify()
        except Exception:
            raise ValueError("Could not read image file. Please upload a valid PNG, JPG, or WEBP.")

        ocr_text = ""
        try:
            ocr_text = pytesseract.image_to_string(Image.open(io.BytesIO(file_bytes))).strip()
        except Exception:
            ocr_text = ""

        return {
            "text": ocr_text,
            "status": "partial",
            "warnings": [
                "Uploaded as a resume photo; analyzed via visual OCR. Verify extracted details carefully."
            ],
            "image_bytes": file_bytes,
            "image_mime": IMAGE_MIME_MAP[ext],
        }
    else:
        raise ValueError("Unsupported file type. Please upload PDF, DOCX, PNG, JPG, or WEBP.")

    if not text.strip():
        return {
            "text": "",
            "status": "needs_better_file",
            "warnings": warnings or ["No selectable text found. Please upload a clearer PDF, DOCX, or photo."],
        }

    return {
        "text": text.strip(),
        "status": "partial" if warnings else "complete",
        "warnings": warnings,
    }
