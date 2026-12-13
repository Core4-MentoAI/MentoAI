"""Upload validation and safe path creation shared by upload endpoints."""
import re
import uuid
from pathlib import Path
from fastapi import HTTPException
from app.core.config import settings

ALLOWED_EXTENSIONS = {
    "application/pdf": {".pdf"},
    "image/png": {".png"},
    "image/jpeg": {".jpg", ".jpeg"},
    "text/plain": {".txt"},
}
SIGNATURES = {
    "application/pdf": b"%PDF-",
    "image/png": b"\x89PNG\r\n\x1a\n",
    "image/jpeg": b"\xff\xd8\xff",
}


def display_filename(filename: str | None) -> str:
    """Return a bounded display name; this value is never used to form a path."""
    name = (filename or "upload").replace("\\", "/").split("/")[-1]
    name = re.sub(r"[^A-Za-z0-9._ -]", "_", name).strip(" .")[:120]
    return name or "upload"


def validate_upload(content: bytes, content_type: str | None, filename: str | None) -> str:
    if not content:
        raise HTTPException(422, "Empty files are not accepted")
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(413, "File exceeds the configured upload limit")
    allowed_exts = ALLOWED_EXTENSIONS.get(content_type or "")
    ext = Path(display_filename(filename)).suffix.lower()
    if not allowed_exts or ext not in allowed_exts:
        raise HTTPException(415, "File extension and supported content type must match")
    signature = SIGNATURES.get(content_type or "")
    if signature and not content.startswith(signature):
        raise HTTPException(415, "File content does not match its declared type")
    if content_type == "image/jpeg" and not content.endswith(b"\xff\xd9"):
        raise HTTPException(415, "JPEG file is incomplete or invalid")
    if content_type == "image/png" and b"IEND\xaeB`\x82" not in content[-16:]:
        raise HTTPException(415, "PNG file is incomplete or invalid")
    if content_type == "application/pdf":
        try:
            import fitz
            with fitz.open(stream=content, filetype="pdf") as pdf:
                if pdf.is_closed or pdf.page_count < 1:
                    raise ValueError("PDF has no pages")
        except Exception as exc:
            raise HTTPException(415, "Invalid or unreadable PDF file") from exc
    if content_type == "text/plain":
        try:
            content.decode("utf-8")
        except UnicodeDecodeError as exc:
            raise HTTPException(415, "Text files must use UTF-8 encoding") from exc
    return ext


def student_storage_path(student_id: str, extension: str) -> Path:
    root = Path(settings.upload_dir).resolve()
    directory = (root / student_id).resolve()
    if not directory.is_relative_to(root):
        raise HTTPException(400, "Invalid storage location")
    directory.mkdir(parents=True, exist_ok=True)
    stored_path = (directory / f"{uuid.uuid4().hex}{extension}").resolve()
    if not stored_path.is_relative_to(directory):
        raise HTTPException(400, "Invalid storage path")
    return stored_path
