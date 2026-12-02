from __future__ import annotations

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import (
    ForgotPasswordIn,
    LoginIn,
    PasswordChangeIn,
    ProfileUpdateIn,
    RefreshIn,
    RegisterIn,
    TokenOut,
    UserOut,
)
from app.services import auth_service
from app.services.serializers import user_out

router = APIRouter(prefix="/auth", tags=["auth"])

COOKIE_NAME = "marocimmo_refresh"
COOKIE_PATH = "/api/v1/auth"


def _set_refresh_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.is_production,
        max_age=settings.refresh_token_expire_days * 24 * 3600,
        path=COOKIE_PATH,
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(COOKIE_NAME, path=COOKIE_PATH)


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterIn, response: Response, db: Session = Depends(get_db)):
    tokens = auth_service.register(
        db,
        name=payload.name,
        email=payload.email,
        password=payload.password,
        phone=payload.phone,
        city=payload.city,
        role=payload.role,
    )
    _set_refresh_cookie(response, tokens["refresh_token"])
    return tokens


@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn, response: Response, db: Session = Depends(get_db)):
    tokens = auth_service.login(db, email=payload.email, password=payload.password)
    _set_refresh_cookie(response, tokens["refresh_token"])
    return tokens


@router.post("/refresh", response_model=TokenOut)
def refresh(payload: RefreshIn, request: Request, response: Response, db: Session = Depends(get_db)):
    token = payload.refresh_token or request.cookies.get(COOKIE_NAME)
    if not token:
        from fastapi import HTTPException

        raise HTTPException(status_code=401, detail="Jeton de rafraîchissement manquant.")
    tokens = auth_service.refresh(db, token)
    _set_refresh_cookie(response, tokens["refresh_token"])
    return tokens


@router.post("/logout")
def logout(payload: RefreshIn, request: Request, response: Response, db: Session = Depends(get_db)):
    token = payload.refresh_token or request.cookies.get(COOKIE_NAME)
    auth_service.revoke_refresh(db, token)
    _clear_refresh_cookie(response)
    return {"detail": "Déconnecté."}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user_out(user)


@router.put("/me", response_model=UserOut)
def update_me(payload: ProfileUpdateIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    updated = auth_service.update_profile(db, user, payload.model_dump(exclude_unset=True))
    return user_out(updated)


@router.post("/change-password")
def change_password(payload: PasswordChangeIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    auth_service.change_password(db, user, payload.current_password, payload.next_password)
    return {"detail": "Mot de passe mis à jour."}


@router.post("/forgot-password", status_code=status.HTTP_202_ACCEPTED)
def forgot_password(payload: ForgotPasswordIn):
    return {"detail": "Si cette adresse existe, un email de réinitialisation sera envoyé."}
