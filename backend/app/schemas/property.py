from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import AliasChoices, Field, field_validator

from app.schemas.common import APIModel


class PropertyBaseIn(APIModel):
    title: str = Field(min_length=3, max_length=160)
    description: str = Field(default="", max_length=5000)
    transaction: str = Field(
        default="sale", validation_alias=AliasChoices("transaction", "transaction_type", "transactionType")
    )
    category: str = Field(default="appartement", max_length=80)
    property_type: str = Field(default="appartement", max_length=40)
    city_id: str | None = Field(default=None, validation_alias=AliasChoices("cityId", "city_id"))
    city: str | None = Field(default=None, max_length=80)
    district: str = Field(default="", max_length=120)
    address: str = Field(default="", max_length=255)
    price: Decimal = Field(default=Decimal("0"), ge=0, le=Decimal("999999999999"))
    surface: Decimal = Field(
        default=Decimal("0"), ge=0, validation_alias=AliasChoices("surface", "surface_area", "surfaceArea")
    )
    bedrooms: int = Field(default=0, ge=0, le=100)
    bathrooms: int = Field(default=0, ge=0, le=100)
    floor_number: int = Field(default=0, ge=0, le=200, validation_alias=AliasChoices("floorNumber", "floor"))
    total_floors: int = Field(default=0, ge=0, le=200)
    year_built: int | None = Field(default=None, ge=1800, le=2100)
    condition: str = Field(default="Bon état", max_length=40)
    furnished: bool = False
    title_deed: bool = False
    parking: bool | None = None
    elevator: bool | None = None
    terrace: bool | None = None
    garden: bool | None = None
    swimming_pool: bool | None = None
    amenities: list[str] = Field(default_factory=list)
    images: list[str] = Field(default_factory=list, max_length=10)
    contact_name: str = Field(default="", max_length=120)
    contact_phone: str = Field(default="", max_length=32)
    contact_email: str = Field(default="", max_length=255)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)

    @field_validator("transaction")
    @classmethod
    def validate_transaction(cls, value: str) -> str:
        mapping = {"achat": "sale", "sale": "sale", "location": "rent", "rent": "rent"}
        normalized = mapping.get(value.lower())
        if not normalized:
            raise ValueError("transaction doit être 'sale' ou 'rent'.")
        return normalized

    @field_validator("images")
    @classmethod
    def validate_images(cls, value: list[str]) -> list[str]:
        cleaned = [item.strip() for item in value if item and item.strip()]
        if len(cleaned) > 10:
            raise ValueError("10 photos maximum par annonce.")
        return cleaned


class PropertyCreateIn(PropertyBaseIn):
    pass


class PropertyUpdateIn(APIModel):
    title: str | None = Field(default=None, min_length=3, max_length=160)
    description: str | None = Field(default=None, max_length=5000)
    transaction: str | None = None
    category: str | None = Field(default=None, max_length=80)
    property_type: str | None = Field(default=None, max_length=40)
    city_id: str | None = Field(default=None, validation_alias=AliasChoices("cityId", "city_id"))
    city: str | None = Field(default=None, max_length=80)
    district: str | None = Field(default=None, max_length=120)
    address: str | None = Field(default=None, max_length=255)
    price: Decimal | None = Field(default=None, ge=0)
    surface: Decimal | None = Field(
        default=None, ge=0, validation_alias=AliasChoices("surface", "surface_area", "surfaceArea")
    )
    bedrooms: int | None = Field(default=None, ge=0, le=100)
    bathrooms: int | None = Field(default=None, ge=0, le=100)
    floor_number: int | None = Field(default=None, ge=0, le=200, validation_alias=AliasChoices("floorNumber", "floor"))
    total_floors: int | None = Field(default=None, ge=0, le=200)
    year_built: int | None = Field(default=None, ge=1800, le=2100)
    condition: str | None = Field(default=None, max_length=40)
    furnished: bool | None = None
    title_deed: bool | None = None
    parking: bool | None = None
    elevator: bool | None = None
    terrace: bool | None = None
    garden: bool | None = None
    swimming_pool: bool | None = None
    amenities: list[str] | None = None
    images: list[str] | None = Field(default=None, max_length=10)
    contact_name: str | None = Field(default=None, max_length=120)
    contact_phone: str | None = Field(default=None, max_length=32)
    contact_email: str | None = Field(default=None, max_length=255)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)

    @field_validator("transaction")
    @classmethod
    def validate_transaction(cls, value: str | None) -> str | None:
        if value is None:
            return None
        mapping = {"achat": "sale", "sale": "sale", "location": "rent", "rent": "rent"}
        normalized = mapping.get(value.lower())
        if not normalized:
            raise ValueError("transaction doit être 'sale' ou 'rent'.")
        return normalized


class PropertyStatusIn(APIModel):
    status: str


class ApproveIn(APIModel):
    note: str | None = Field(default=None, max_length=1000)


class RejectIn(APIModel):
    reason: str = Field(min_length=3, max_length=2000)


class RequestChangesIn(APIModel):
    message: str = Field(min_length=3, max_length=2000)


class PropertyOut(APIModel):
    id: UUID
    reference: str
    owner_id: UUID
    title: str
    description: str
    transaction: str
    category: str
    category_label: str = ""
    property_type: str = ""
    city_id: str
    city: str
    district: str = ""
    address: str = ""
    price: float
    surface: float
    bedrooms: int
    bathrooms: int
    floor: str = ""
    floor_number: int = 0
    total_floors: int = 0
    year_built: int | None = None
    condition: str = ""
    furnished: bool = False
    parking: bool = False
    elevator: bool = False
    terrace: bool = False
    garden: bool = False
    swimming_pool: bool = False
    amenities: list[str] = Field(default_factory=list)
    images: list[str] = Field(default_factory=list)
    status: str
    rejection_reason: str | None = None
    admin_message: str | None = None
    featured: bool = False
    verified: bool = False
    views: int = 0
    latitude: float | None = None
    longitude: float | None = None
    contact_name: str = ""
    contact_phone: str = ""
    contact_email: str = ""
    created_at: datetime | None = None
    updated_at: datetime | None = None
    submitted_at: datetime | None = None
    published_at: datetime | None = None
    owner_name: str = ""


class PropertySummaryOut(APIModel):
    id: UUID
    title: str
    reference: str
    price: float
    city: str = ""
    transaction: str = ""
    images: list[str] = Field(default_factory=list)
    status: str = ""


class PropertyStatusCountsOut(APIModel):
    total: int = 0
    draft: int = 0
    pending: int = 0
    published: int = 0
    rejected: int = 0
    changes_requested: int = 0
    sold: int = 0
    rented: int = 0
    archived: int = 0


class PropertyStatusUpdateResult(APIModel):
    property: PropertyOut
    status: str
    message: str


class UploadItemOut(APIModel):
    url: str
    filename: str
    size: int


class UploadListOut(APIModel):
    files: list[UploadItemOut]


class ImageUploadListOut(APIModel):
    files: list[UploadItemOut]
    property: PropertyOut


class OwnerStatusLiteral(APIModel):
    status: Literal["sold", "rented"]
