from __future__ import annotations

import uuid
from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.favorite import Favorite
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.recent_view import RecentView
from app.models.user import User
from app.models.visit import Visit

INQUIRY_STATUSES = {"sent", "viewed", "replied", "closed"}
VISIT_TRANSITIONS = {
    "owner": {"pending": {"confirmed", "declined"}, "confirmed": {"completed"}},
    "client": {"pending": {"cancelled"}, "confirmed": {"cancelled"}},
    "admin": {
        "pending": {"confirmed", "declined", "cancelled", "completed"},
        "confirmed": {"completed", "cancelled"},
        "declined": {"pending", "confirmed"},
        "cancelled": {"pending"},
        "completed": set(),
    },
}


def _published_property(db: Session, property_id: uuid.UUID) -> Property:
    property = db.get(Property, property_id)
    if not property or property.status != "published":
        raise HTTPException(status_code=404, detail="Bien introuvable ou non disponible.")
    return property


def _visible_inquiry(db: Session, inquiry_id: uuid.UUID, user: User) -> Inquiry:
    inquiry = db.scalar(
        select(Inquiry)
        .where(Inquiry.id == inquiry_id)
        .options(selectinload(Inquiry.client), selectinload(Inquiry.owner), selectinload(Inquiry.property))
    )
    if not inquiry:
        raise HTTPException(status_code=404, detail="Demande introuvable.")
    if user.role != "admin" and user.id not in {inquiry.client_id, inquiry.owner_id}:
        raise HTTPException(status_code=403, detail="Accès refusé.")
    return inquiry


def create_inquiry(db: Session, client: User, property_id: uuid.UUID, subject: str, message: str) -> Inquiry:
    property = _published_property(db, property_id)
    if property.owner_id == client.id:
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas contacter votre propre annonce.")
    inquiry = Inquiry(
        client_id=client.id,
        owner_id=property.owner_id,
        property_id=property.id,
        subject=subject or "Demande d’information",
        message=message,
        status="sent",
    )
    db.add(inquiry)
    db.commit()
    return _visible_inquiry(db, inquiry.id, client)


def list_inquiries(db: Session, user: User) -> list[Inquiry]:
    stmt = (
        select(Inquiry)
        .options(selectinload(Inquiry.client), selectinload(Inquiry.owner), selectinload(Inquiry.property))
        .order_by(Inquiry.created_at.desc())
    )
    if user.role == "client":
        stmt = stmt.where(Inquiry.client_id == user.id)
    elif user.role == "owner":
        stmt = stmt.where(Inquiry.owner_id == user.id)
    return list(db.scalars(stmt).all())


def reply_inquiry(db: Session, user: User, inquiry_id: uuid.UUID, message: str) -> Inquiry:
    inquiry = _visible_inquiry(db, inquiry_id, user)
    if user.role == "client":
        raise HTTPException(status_code=403, detail="Seul le propriétaire peut répondre.")
    inquiry.reply = message
    inquiry.status = "replied"
    inquiry.replied_at = datetime.now(UTC)
    db.commit()
    return _visible_inquiry(db, inquiry_id, user)


def set_inquiry_status(db: Session, user: User, inquiry_id: uuid.UUID, status: str) -> Inquiry:
    if status not in INQUIRY_STATUSES:
        raise HTTPException(status_code=422, detail="Statut invalide.")
    inquiry = _visible_inquiry(db, inquiry_id, user)
    if user.role == "client" and status != "closed":
        raise HTTPException(status_code=403, detail="Un client ne peut que clôturer sa demande.")
    inquiry.status = status
    db.commit()
    return _visible_inquiry(db, inquiry_id, user)


def _visible_visit(db: Session, visit_id: uuid.UUID, user: User) -> Visit:
    visit = db.scalar(
        select(Visit)
        .where(Visit.id == visit_id)
        .options(selectinload(Visit.client), selectinload(Visit.owner), selectinload(Visit.property))
    )
    if not visit:
        raise HTTPException(status_code=404, detail="Demande de visite introuvable.")
    if user.role != "admin" and user.id not in {visit.client_id, visit.owner_id}:
        raise HTTPException(status_code=403, detail="Accès refusé.")
    return visit


def create_visit(
    db: Session, client: User, property_id: uuid.UUID, requested_date, requested_time: str, message: str
) -> Visit:
    property = _published_property(db, property_id)
    if property.owner_id == client.id:
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas visiter votre propre bien.")
    if requested_date < datetime.now(UTC).date():
        raise HTTPException(status_code=422, detail="La date de visite ne peut pas être dans le passé.")
    visit = Visit(
        client_id=client.id,
        owner_id=property.owner_id,
        property_id=property.id,
        requested_date=requested_date,
        requested_time=requested_time,
        message=message or "",
        status="pending",
    )
    db.add(visit)
    db.commit()
    return _visible_visit(db, visit.id, client)


def list_visits(db: Session, user: User) -> list[Visit]:
    stmt = (
        select(Visit)
        .options(selectinload(Visit.client), selectinload(Visit.owner), selectinload(Visit.property))
        .order_by(Visit.requested_date.desc(), Visit.requested_time.desc())
    )
    if user.role == "client":
        stmt = stmt.where(Visit.client_id == user.id)
    elif user.role == "owner":
        stmt = stmt.where(Visit.owner_id == user.id)
    return list(db.scalars(stmt).all())


def set_visit_status(db: Session, user: User, visit_id: uuid.UUID, status: str) -> Visit:
    visit = _visible_visit(db, visit_id, user)
    allowed = VISIT_TRANSITIONS.get(user.role, {})
    if status not in allowed.get(visit.status, set()):
        raise HTTPException(status_code=400, detail="Transition de visite non autorisée.")
    visit.status = status
    db.commit()
    return _visible_visit(db, visit_id, user)


def favorite_ids(db: Session, user_id: uuid.UUID) -> list[uuid.UUID]:
    return list(db.scalars(select(Favorite.property_id).where(Favorite.user_id == user_id)).all())


def favorite_items(db: Session, user_id: uuid.UUID) -> list[Property]:
    stmt = (
        select(Property)
        .join(Favorite, Favorite.property_id == Property.id)
        .where(Favorite.user_id == user_id, Property.status == "published")
        .options(
            selectinload(Property.images),
            selectinload(Property.owner),
            selectinload(Property.category),
            selectinload(Property.city),
        )
        .order_by(Favorite.created_at.desc())
    )
    return list(db.scalars(stmt).unique().all())


def add_favorite(db: Session, user_id: uuid.UUID, property_id: uuid.UUID) -> bool:
    property = _published_property(db, property_id)
    existing = db.scalar(select(Favorite).where(Favorite.user_id == user_id, Favorite.property_id == property.id))
    if existing:
        return True
    db.add(Favorite(user_id=user_id, property_id=property.id))
    db.commit()
    return True


def remove_favorite(db: Session, user_id: uuid.UUID, property_id: uuid.UUID) -> bool:
    favorite = db.scalar(select(Favorite).where(Favorite.user_id == user_id, Favorite.property_id == property_id))
    if favorite:
        db.delete(favorite)
        db.commit()
    return False


def recent_property_ids(db: Session, user_id: uuid.UUID) -> list[uuid.UUID]:
    return list(
        db.scalars(
            select(RecentView.property_id)
            .where(RecentView.user_id == user_id)
            .order_by(RecentView.viewed_at.desc())
            .limit(8)
        ).all()
    )
