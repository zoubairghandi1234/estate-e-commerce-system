from __future__ import annotations

import uuid

from fastapi import HTTPException
from sqlalchemy import delete as sa_delete
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.favorite import Favorite
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.user import User
from app.models.visit import Visit


def list_users(
    db: Session, *, role: str | None = None, status: str | None = None, query: str | None = None
) -> list[User]:
    stmt = select(User).order_by(User.created_at.desc())
    if role and role != "all":
        stmt = stmt.where(User.role == role)
    if status and status != "all":
        stmt = stmt.where(User.is_active.is_(status == "active"))
    if query:
        like = f"%{query.strip()}%"
        stmt = stmt.where(or_(User.full_name.ilike(like), User.email.ilike(like), User.city.ilike(like)))
    return list(db.scalars(stmt).all())


def directory(db: Session, user: User) -> list[User]:
    if user.role == "admin":
        return list(db.scalars(select(User).order_by(User.full_name)).all())
    related: set[uuid.UUID] = {user.id}
    if user.role == "client":
        related.update(db.scalars(select(Inquiry.owner_id).where(Inquiry.client_id == user.id)).all())
        related.update(db.scalars(select(Visit.owner_id).where(Visit.client_id == user.id)).all())
        related.update(
            db.scalars(
                select(Property.owner_id)
                .join(Favorite, Favorite.property_id == Property.id)
                .where(Favorite.user_id == user.id)
            ).all()
        )
    elif user.role == "owner":
        related.update(db.scalars(select(Inquiry.client_id).where(Inquiry.owner_id == user.id)).all())
        related.update(db.scalars(select(Visit.client_id).where(Visit.owner_id == user.id)).all())
    return list(db.scalars(select(User).where(User.id.in_(related)).order_by(User.full_name)).all())


def owner_stats(db: Session) -> list[dict]:
    counts = dict(db.execute(select(Property.owner_id, func.count()).group_by(Property.owner_id)).all())
    published = dict(
        db.execute(
            select(Property.owner_id, func.count()).where(Property.status == "published").group_by(Property.owner_id)
        ).all()
    )
    pending = dict(
        db.execute(
            select(Property.owner_id, func.count()).where(Property.status == "pending").group_by(Property.owner_id)
        ).all()
    )
    owners = db.scalars(select(User).where(User.role == "owner").order_by(User.full_name)).all()
    return [
        {
            "owner": owner,
            "property_count": counts.get(owner.id, 0),
            "published_count": published.get(owner.id, 0),
            "pending_count": pending.get(owner.id, 0),
        }
        for owner in owners
    ]


def client_stats(db: Session) -> list[dict]:
    inquiries = dict(db.execute(select(Inquiry.client_id, func.count()).group_by(Inquiry.client_id)).all())
    visits = dict(db.execute(select(Visit.client_id, func.count()).group_by(Visit.client_id)).all())
    favorites = dict(db.execute(select(Favorite.user_id, func.count()).group_by(Favorite.user_id)).all())
    clients = db.scalars(select(User).where(User.role == "client").order_by(User.full_name)).all()
    return [
        {
            "client": client,
            "inquiry_count": inquiries.get(client.id, 0),
            "visit_count": visits.get(client.id, 0),
            "favorite_count": favorites.get(client.id, 0),
        }
        for client in clients
    ]


def get_user(db: Session, user_id: uuid.UUID) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    return user


def update_user(db: Session, user_id: uuid.UUID, payload: dict) -> User:
    user = get_user(db, user_id)
    email = payload.get("email")
    if email and email.lower().strip() != user.email:
        if db.scalar(select(User.id).where(User.email == email.lower().strip())):
            raise HTTPException(status_code=409, detail="Cette adresse email est déjà utilisée.")
        user.email = email.lower().strip()
    if payload.get("name"):
        user.full_name = payload["name"]
    for field in ("phone", "city", "job_title"):
        if payload.get(field) is not None:
            setattr(user, field, payload[field])
    if payload.get("is_verified") is not None:
        user.is_verified = payload["is_verified"]
    db.commit()
    db.refresh(user)
    return user


def _active_admin_count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(User).where(User.role == "admin", User.is_active.is_(True))) or 0


def set_user_status(db: Session, user_id: uuid.UUID, status: str, actor: User) -> User:
    user = get_user(db, user_id)
    if status not in {"active", "suspended"}:
        raise HTTPException(status_code=422, detail="Statut invalide.")
    if status == "suspended" and user.role == "admin" and user.is_active and _active_admin_count(db) <= 1:
        raise HTTPException(status_code=409, detail="Le dernier administrateur actif ne peut pas être suspendu.")
    if status == "suspended" and user.id == actor.id:
        raise HTTPException(status_code=409, detail="Vous ne pouvez pas suspendre votre propre compte.")
    user.is_active = status == "active"
    db.commit()
    db.refresh(user)
    return user


def set_user_role(db: Session, user_id: uuid.UUID, role: str, actor: User) -> User:
    user = get_user(db, user_id)
    if role not in {"admin", "owner", "client"}:
        raise HTTPException(status_code=422, detail="Rôle invalide.")
    if user.id == actor.id and role != "admin":
        raise HTTPException(status_code=409, detail="Vous ne pouvez pas retirer votre propre rôle administrateur.")
    if user.role == "admin" and role != "admin" and user.is_active and _active_admin_count(db) <= 1:
        raise HTTPException(status_code=409, detail="Le dernier administrateur actif ne peut pas être rétrogradé.")
    user.role = role
    user.job_title = {"admin": "Administrateur", "owner": "Propriétaire", "client": "Client"}[role]
    db.commit()
    db.refresh(user)
    return user


def delete_user(db: Session, user_id: uuid.UUID, actor: User) -> None:
    user = get_user(db, user_id)
    if user.id == actor.id:
        raise HTTPException(status_code=409, detail="Vous ne pouvez pas supprimer votre propre compte.")
    if user.role == "admin" and user.is_active and _active_admin_count(db) <= 1:
        raise HTTPException(status_code=409, detail="Le dernier administrateur actif ne peut pas être supprimé.")
    owned = db.scalar(select(func.count()).select_from(Property).where(Property.owner_id == user.id)) or 0
    if owned:
        raise HTTPException(
            status_code=409, detail="Cet utilisateur possède des annonces : suspendez-le au lieu de le supprimer."
        )
    user_id_to_delete = user.id
    db.execute(sa_delete(User).where(User.id == user_id_to_delete))
    db.commit()
