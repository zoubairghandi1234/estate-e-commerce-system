from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_owner_or_admin
from app.db.session import get_db
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.models.user import User
from app.schemas.common import MessageOut
from app.schemas.property import ImageUploadListOut, PropertyOut, UploadItemOut, UploadListOut
from app.services import property_service
from app.services.image_service import delete_upload, save_upload
from app.services.serializers import property_out

router = APIRouter(tags=["images"])


def _owned_property(db: Session, property_id: uuid.UUID, user: User) -> Property:
    property = property_service.get_property_any(db, property_id)
    if user.role != "admin" and property.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Cette annonce ne vous appartient pas.")
    return property


@router.post("/uploads", response_model=UploadListOut, status_code=201)
def upload_files(
    files: list[UploadFile] = File(...),
    _: User = Depends(require_owner_or_admin),
):
    if not files:
        raise HTTPException(status_code=422, detail="Aucun fichier reçu.")
    if len(files) > 10:
        raise HTTPException(status_code=422, detail="10 images maximum par envoi.")
    saved = [UploadItemOut(**save_upload(file)) for file in files]
    return {"files": saved}


@router.post("/properties/{property_id}/images", response_model=ImageUploadListOut, status_code=201)
def attach_images(
    property_id: uuid.UUID,
    files: list[UploadFile] = File(...),
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    property = _owned_property(db, property_id, user)
    existing = list(property.images)
    if len(existing) + len(files) > 10:
        raise HTTPException(status_code=422, detail="10 photos maximum par annonce.")
    saved = [UploadItemOut(**save_upload(file)) for file in files]
    urls = [image.image_path for image in existing] + [item.url for item in saved]
    property = property_service.update_property(db, user, property_id, {"images": urls})
    return {"files": saved, "property": property_out(property)}


@router.delete("/properties/{property_id}/images/{image_id}", response_model=PropertyOut)
def delete_image(
    property_id: uuid.UUID,
    image_id: uuid.UUID,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    property = _owned_property(db, property_id, user)
    image = db.get(PropertyImage, image_id)
    if not image or image.property_id != property.id:
        raise HTTPException(status_code=404, detail="Image introuvable.")
    was_cover = image.is_cover
    image_path = image.image_path
    db.delete(image)
    db.flush()
    if was_cover:
        remaining = db.scalars(
            select(PropertyImage).where(PropertyImage.property_id == property.id).order_by(PropertyImage.sort_order)
        ).all()
        if remaining:
            remaining[0].is_cover = True
    db.commit()
    delete_upload(image_path)
    return property_out(property_service.get_property_any(db, property_id))


@router.put("/properties/{property_id}/images/{image_id}/cover", response_model=PropertyOut)
def set_cover(
    property_id: uuid.UUID,
    image_id: uuid.UUID,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    property = _owned_property(db, property_id, user)
    images = db.scalars(select(PropertyImage).where(PropertyImage.property_id == property.id)).all()
    target = next((image for image in images if image.id == image_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Image introuvable.")
    for image in images:
        image.is_cover = image.id == target.id
    db.commit()
    return property_out(property_service.get_property_any(db, property_id))


@router.get("/uploads/health", response_model=MessageOut)
def upload_health(_: User = Depends(get_current_user)):
    return {"detail": "ok"}
