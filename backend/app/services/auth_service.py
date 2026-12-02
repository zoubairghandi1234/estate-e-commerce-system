from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

import jwt
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    needs_rehash,
    token_hash,
    verify_password,
)
from app.models.refresh_token import RefreshToken
from app.models.user import User
from app.services.serializers import user_out


def _auth_error(message: str = "Identifiants invalides.") -> HTTPException:
    return HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=message)


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email.lower().strip()))


def issue_tokens(db: Session, user: User) -> dict:
    access = create_access_token(user.id)
    refresh, refresh_hash, expires_at = create_refresh_token(user.id)
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=refresh_hash,
            expires_at=expires_at,
        )
    )
    db.commit()
    return {
        "access_token": access,
        "refresh_token": refresh,
        "token_type": "bearer",
        "expires_in": settings.access_token_expire_minutes * 60,
        "user": user_out(user),
    }


def register(db: Session, *, name: str, email: str, password: str, phone: str, city: str, role: str) -> dict:
    email = email.lower().strip()
    if get_user_by_email(db, email):
        raise HTTPException(status_code=409, detail="Un compte existe déjà avec cette adresse email.")
    role = role if role in {"client", "owner"} else "client"
    user = User(
        full_name=name.strip(),
        email=email,
        phone=phone or "",
        city=city or "Casablanca",
        preferred_city=city or "Casablanca",
        role=role,
        hashed_password=hash_password(password),
        avatar="/images/avatars/u44.jpg" if role == "client" else "/images/avatars/u47.jpg",
        job_title="Client" if role == "client" else "Propriétaire",
        is_verified=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return issue_tokens(db, user)


def login(db: Session, *, email: str, password: str) -> dict:
    user = get_user_by_email(db, email)
    if not user or not verify_password(password, user.hashed_password):
        raise _auth_error()
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Ce compte est suspendu. Contactez l’administration.")
    if needs_rehash(user.hashed_password):
        user.hashed_password = hash_password(password)
        db.commit()
    return issue_tokens(db, user)


def decode_refresh_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
    except jwt.ExpiredSignatureError as exc:
        raise _auth_error("Session expirée. Reconnectez-vous.") from exc
    except jwt.InvalidTokenError as exc:
        raise _auth_error("Jeton de rafraîchissement invalide.") from exc
    if payload.get("type") != "refresh" or not payload.get("jti") or not payload.get("sub"):
        raise _auth_error("Jeton de rafraîchissement invalide.")
    return payload


def refresh(db: Session, token: str) -> dict:
    payload = decode_refresh_token(token)
    record = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash(payload["jti"])))
    if not record or record.revoked or record.expires_at < datetime.now(UTC):
        raise _auth_error("Session expirée. Reconnectez-vous.")
    user = db.get(User, record.user_id)
    if not user or not user.is_active:
        raise _auth_error("Compte indisponible.")
    record.revoked = True
    db.commit()
    return issue_tokens(db, user)


def revoke_refresh(db: Session, token: str | None) -> None:
    if not token:
        return
    try:
        payload = decode_refresh_token(token)
    except HTTPException:
        return
    record = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash(payload["jti"])))
    if record and not record.revoked:
        record.revoked = True
        db.commit()


def revoke_all(db: Session, user_id: uuid.UUID) -> None:
    records = db.scalars(select(RefreshToken).where(RefreshToken.user_id == user_id, RefreshToken.revoked.is_(False)))
    for record in records:
        record.revoked = True
    db.commit()


def update_profile(db: Session, user: User, patch: dict) -> User:
    email = patch.pop("email", None)
    if email and email.lower().strip() != user.email:
        existing = get_user_by_email(db, email)
        if existing and existing.id != user.id:
            raise HTTPException(status_code=409, detail="Cette adresse email est déjà utilisée.")
        user.email = email.lower().strip()
    name = patch.pop("name", None)
    if name:
        user.full_name = name.strip()
    for field in ("phone", "city", "preferred_city", "bio"):
        value = patch.get(field)
        if value is not None:
            setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


def change_password(db: Session, user: User, current_password: str, next_password: str) -> None:
    if not verify_password(current_password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Le mot de passe actuel est incorrect.")
    if current_password == next_password:
        raise HTTPException(status_code=400, detail="Le nouveau mot de passe doit être différent.")
    user.hashed_password = hash_password(next_password)
    db.commit()
    revoke_all(db, user.id)


def token_expiry() -> datetime:
    return datetime.now(UTC) + timedelta(days=settings.refresh_token_expire_days)
