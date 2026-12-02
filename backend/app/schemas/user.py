from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import EmailStr, Field, field_validator

from app.schemas.common import APIModel


class UserOut(APIModel):
    id: UUID
    name: str
    email: str
    phone: str = ""
    role: str
    avatar: str = ""
    verified: bool = False
    member_since: str = ""
    status: str = "active"
    job_title: str = ""
    city: str = ""
    preferred_city: str = ""
    bio: str = ""
    created_at: datetime | None = None


class RegisterIn(APIModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str = Field(default="", max_length=32)
    city: str = Field(default="Casablanca", max_length=80)
    role: Literal["client", "owner"] = "client"


class LoginIn(APIModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshIn(APIModel):
    refresh_token: str | None = None


class TokenOut(APIModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserOut


class ProfileUpdateIn(APIModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=32)
    city: str | None = Field(default=None, max_length=80)
    preferred_city: str | None = Field(default=None, max_length=80)
    bio: str | None = Field(default=None, max_length=400)

    @field_validator("name", "phone", "city", "preferred_city", "bio")
    @classmethod
    def not_blank(cls, value: str | None) -> str | None:
        if value is not None and value.strip() == "":
            raise ValueError("Ce champ ne peut pas être vide.")
        return value


class PasswordChangeIn(APIModel):
    current_password: str = Field(min_length=1, max_length=128)
    next_password: str = Field(min_length=8, max_length=128)


class ForgotPasswordIn(APIModel):
    email: EmailStr


class AdminUserUpdateIn(APIModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=32)
    city: str | None = Field(default=None, max_length=80)
    job_title: str | None = Field(default=None, max_length=80)
    is_verified: bool | None = None


class UserStatusIn(APIModel):
    status: Literal["active", "suspended"]


class UserRoleIn(APIModel):
    role: Literal["admin", "owner", "client"]


class OwnerStatsOut(UserOut):
    property_count: int = 0
    published_count: int = 0
    pending_count: int = 0


class ClientStatsOut(UserOut):
    inquiry_count: int = 0
    visit_count: int = 0
    favorite_count: int = 0
