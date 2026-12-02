from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_client
from app.db.session import get_db
from app.models.user import User
from app.schemas.inquiry import (
    InquiryCreateIn,
    InquiryOut,
    InquiryReplyIn,
    InquiryStatusIn,
    VisitCreateIn,
    VisitOut,
    VisitStatusIn,
)
from app.services import engagement_service
from app.services.serializers import inquiry_out, property_out, visit_out

router = APIRouter(tags=["engagement"])


@router.get("/favorites", response_model=dict)
def favorites(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ids = engagement_service.favorite_ids(db, user.id)
    items = engagement_service.favorite_items(db, user.id)
    return {"ids": [str(item) for item in ids], "items": [property_out(item) for item in items]}


@router.post("/favorites/{property_id}", response_model=dict)
def add_favorite(property_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    favorited = engagement_service.add_favorite(db, user.id, property_id)
    ids = engagement_service.favorite_ids(db, user.id)
    return {"favorited": favorited, "ids": [str(item) for item in ids]}


@router.delete("/favorites/{property_id}", response_model=dict)
def delete_favorite(property_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    favorited = engagement_service.remove_favorite(db, user.id, property_id)
    ids = engagement_service.favorite_ids(db, user.id)
    return {"favorited": favorited, "ids": [str(item) for item in ids]}


@router.get("/recent-views", response_model=list[str])
def recent_views(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [str(item) for item in engagement_service.recent_property_ids(db, user.id)]


@router.post("/recent-views/{property_id}", response_model=dict)
def record_recent_view(property_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    from app.services import property_service

    property_service.increment_views(db, property_id, user)
    return {"detail": "ok"}


@router.post("/inquiries", response_model=InquiryOut, status_code=201)
def create_inquiry(payload: InquiryCreateIn, user: User = Depends(require_client), db: Session = Depends(get_db)):
    inquiry = engagement_service.create_inquiry(db, user, payload.property_id, payload.subject, payload.message)
    return inquiry_out(inquiry)


@router.get("/inquiries", response_model=list[InquiryOut])
def list_inquiries(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [inquiry_out(item) for item in engagement_service.list_inquiries(db, user)]


@router.get("/inquiries/{inquiry_id}", response_model=InquiryOut)
def get_inquiry(inquiry_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return inquiry_out(engagement_service._visible_inquiry(db, inquiry_id, user))


@router.put("/inquiries/{inquiry_id}/status", response_model=InquiryOut)
def set_inquiry_status(
    inquiry_id: uuid.UUID,
    payload: InquiryStatusIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return inquiry_out(engagement_service.set_inquiry_status(db, user, inquiry_id, payload.status))


@router.post("/inquiries/{inquiry_id}/reply", response_model=InquiryOut)
def reply_inquiry(
    inquiry_id: uuid.UUID,
    payload: InquiryReplyIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return inquiry_out(engagement_service.reply_inquiry(db, user, inquiry_id, payload.message))


@router.post("/visits", response_model=VisitOut, status_code=201)
def create_visit(payload: VisitCreateIn, user: User = Depends(require_client), db: Session = Depends(get_db)):
    visit = engagement_service.create_visit(db, user, payload.property_id, payload.date, payload.time, payload.note)
    return visit_out(visit)


@router.get("/visits", response_model=list[VisitOut])
def list_visits(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [visit_out(item) for item in engagement_service.list_visits(db, user)]


@router.get("/visits/{visit_id}", response_model=VisitOut)
def get_visit(visit_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return visit_out(engagement_service._visible_visit(db, visit_id, user))


@router.put("/visits/{visit_id}/status", response_model=VisitOut)
def set_visit_status(
    visit_id: uuid.UUID,
    payload: VisitStatusIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return visit_out(engagement_service.set_visit_status(db, user, visit_id, payload.status))
