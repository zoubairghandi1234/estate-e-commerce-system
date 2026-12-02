from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.property import Property


class City(Base, UUIDPrimaryKeyMixin):
    __tablename__ = "cities"

    name: Mapped[str] = mapped_column(String(80), nullable=False)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    region: Mapped[str] = mapped_column(String(120), default="Maroc", nullable=False)
    image: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    districts: Mapped[list[str]] = mapped_column(JSONB, default=list, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    properties: Mapped[list[Property]] = relationship("Property", back_populates="city")
