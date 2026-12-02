from __future__ import annotations

import uuid
from io import BytesIO
from pathlib import Path

from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from app.core.config import settings

FORMAT_EXTENSIONS = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def save_upload(file: UploadFile) -> dict:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=415, detail="Format d’image non supporté (JPG, PNG ou WebP).")
    content = file.file.read()
    if not content:
        raise HTTPException(status_code=422, detail="Le fichier image est vide.")
    if len(content) > settings.max_upload_size:
        raise HTTPException(status_code=413, detail="L’image dépasse la taille maximale de 5 Mo.")
    try:
        with Image.open(BytesIO(content)) as image:
            image_format = image.format
            image.verify()
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=415, detail="Le fichier n’est pas une image valide.") from exc
    extension = FORMAT_EXTENSIONS.get(image_format or "")
    if not extension:
        raise HTTPException(status_code=415, detail="Format d’image non supporté (JPG, PNG ou WebP).")
    filename = f"{uuid.uuid4().hex}{extension}"
    destination: Path = settings.upload_path / filename
    destination.write_bytes(content)
    return {
        "url": f"/uploads/{filename}",
        "filename": filename,
        "size": len(content),
    }


def delete_upload(url: str) -> None:
    if not url.startswith("/uploads/"):
        return
    name = url.removeprefix("/uploads/")
    if "/" in name or ".." in name:
        return
    target = settings.upload_path / name
    if target.exists():
        target.unlink()
