from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.favorite import Favorite
    from app.models.inquiry import Inquiry
    from app.models.property import Property
    from app.models.recent_view import RecentView
    from app.models.refresh_token import RefreshToken
    from app.models.visit import Visit


class User(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "users"

    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(16), default="client", index=True, nullable=False)
    avatar: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    city: Mapped[str] = mapped_column(String(80), default="Casablanca", nullable=False)
    preferred_city: Mapped[str] = mapped_column(String(80), default="Casablanca", nullable=False)
    job_title: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    bio: Mapped[str] = mapped_column(String(400), default="", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    properties: Mapped[list[Property]] = relationship("Property", back_populates="owner", cascade="all, delete-orphan")
    favorites: Mapped[list[Favorite]] = relationship("Favorite", back_populates="user", cascade="all, delete-orphan")
    client_inquiries: Mapped[list[Inquiry]] = relationship(
        "Inquiry", foreign_keys="Inquiry.client_id", back_populates="client"
    )
    owner_inquiries: Mapped[list[Inquiry]] = relationship(
        "Inquiry", foreign_keys="Inquiry.owner_id", back_populates="owner"
    )
    client_visits: Mapped[list[Visit]] = relationship("Visit", foreign_keys="Visit.client_id", back_populates="client")
    owner_visits: Mapped[list[Visit]] = relationship("Visit", foreign_keys="Visit.owner_id", back_populates="owner")
    recent_views: Mapped[list[RecentView]] = relationship(
        "RecentView", back_populates="user", cascade="all, delete-orphan"
    )
    refresh_tokens: Mapped[list[RefreshToken]] = relationship(
        "RefreshToken", back_populates="user", cascade="all, delete-orphan"
    )

    @property
    def name(self) -> str:
        return self.full_name
