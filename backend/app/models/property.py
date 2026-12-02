from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    Uuid,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:
    from app.models.category import Category
    from app.models.city import City
    from app.models.favorite import Favorite
    from app.models.inquiry import Inquiry
    from app.models.property_image import PropertyImage
    from app.models.report import Report
    from app.models.user import User
    from app.models.visit import Visit


class Property(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "properties"
    __table_args__ = (
        Index("ix_properties_status_created", "status", "created_at"),
        Index("ix_properties_city_status", "city_id", "status"),
        Index("ix_properties_transaction_price", "transaction_type", "price"),
    )

    reference: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)

    owner_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    category_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("categories.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    city_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("cities.id", ondelete="RESTRICT"), index=True, nullable=False
    )

    title: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    transaction_type: Mapped[str] = mapped_column(String(8), default="sale", index=True, nullable=False)
    property_type: Mapped[str] = mapped_column(String(40), default="appartement", nullable=False)

    price: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=0, nullable=False)
    surface_area: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0, nullable=False)
    bedrooms: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    bathrooms: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    floor: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    total_floors: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    floor_label: Mapped[str] = mapped_column(String(40), default="", nullable=False)

    furnished: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    parking: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    elevator: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    terrace: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    garden: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    swimming_pool: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    amenities: Mapped[list[str]] = mapped_column(JSONB, default=list, nullable=False)

    address: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    district: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)

    condition: Mapped[str] = mapped_column(String(40), default="Bon état", nullable=False)
    year_built: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    title_deed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    contact_name: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    contact_phone: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    contact_email: Mapped[str] = mapped_column(String(255), default="", nullable=False)

    status: Mapped[str] = mapped_column(String(32), default="draft", index=True, nullable=False)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    admin_note: Mapped[str | None] = mapped_column(Text, nullable=True)

    featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    views: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    owner: Mapped[User] = relationship("User", back_populates="properties", lazy="selectin")
    category: Mapped[Category] = relationship("Category", back_populates="properties", lazy="selectin")
    city: Mapped[City] = relationship("City", back_populates="properties", lazy="selectin")
    images: Mapped[list[PropertyImage]] = relationship(
        "PropertyImage",
        back_populates="property",
        cascade="all, delete-orphan",
        order_by="PropertyImage.sort_order",
        lazy="selectin",
    )
    favorites: Mapped[list[Favorite]] = relationship(
        "Favorite", back_populates="property", cascade="all, delete-orphan"
    )
    inquiries: Mapped[list[Inquiry]] = relationship("Inquiry", back_populates="property", cascade="all, delete-orphan")
    visits: Mapped[list[Visit]] = relationship("Visit", back_populates="property", cascade="all, delete-orphan")
    reports: Mapped[list[Report]] = relationship("Report", back_populates="property", cascade="all, delete-orphan")
