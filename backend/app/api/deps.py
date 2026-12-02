from __future__ import annotations

import uuid
from collections.abc import Callable

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models.user import User

bearer = HTTPBearer(auto_error=False)


def _extract_token(request: Request, credentials: HTTPAuthorizationCredentials | None) -> str | None:
    if credentials and credentials.scheme.lower() == "bearer":
        return credentials.credentials
    return None


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    token = _extract_token(request, credentials)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentification requise.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(status_code=401, detail="Session expirée. Reconnectez-vous.") from exc
    except jwt.InvalidTokenError as exc:
        raise HTTPException(status_code=401, detail="Jeton d’authentification invalide.") from exc
    if payload.get("type") != "access" or not payload.get("sub"):
        raise HTTPException(status_code=401, detail="Jeton d’authentification invalide.")
    try:
        user_id = uuid.UUID(payload["sub"])
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Jeton d’authentification invalide.") from exc
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Compte introuvable.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Ce compte est suspendu.")
    return user


def get_optional_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User | None:
    token = _extract_token(request, credentials)
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        if payload.get("type") != "access":
            return None
        user = db.get(User, uuid.UUID(payload["sub"]))
        return user if user and user.is_active else None
    except (jwt.InvalidTokenError, ValueError):
        return None


def require_roles(*roles: str) -> Callable[..., User]:
    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Vous n’avez pas les droits nécessaires pour cette action.")
        return user

    return dependency


require_admin = require_roles("admin")
require_owner = require_roles("owner")
require_client = require_roles("client")
require_owner_or_admin = require_roles("owner", "admin")
require_client_or_admin = require_roles("client", "admin")
