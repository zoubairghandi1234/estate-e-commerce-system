from __future__ import annotations

from datetime import date as date_type
from datetime import datetime
from uuid import UUID

from pydantic import AliasChoices, Field, field_validator

from app.schemas.common import APIModel


class InquiryCreateIn(APIModel):
    property_id: UUID = Field(validation_alias=AliasChoices("propertyId", "property_id"))
    subject: str = Field(default="Demande d’information", max_length=160)
    message: str = Field(min_length=3, max_length=4000)


class InquiryStatusIn(APIModel):
    status: str


class InquiryReplyIn(APIModel):
    message: str = Field(min_length=1, max_length=4000)


class InquiryOut(APIModel):
    id: UUID
    property_id: UUID
    owner_id: UUID
    client_id: UUID
    client_name: str = ""
    client_email: str = ""
    client_phone: str = ""
    owner_name: str = ""
    property_title: str = ""
    property_reference: str = ""
    subject: str = ""
    message: str = ""
    status: str = "sent"
    reply: str | None = None
    replied_at: datetime | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


class VisitCreateIn(APIModel):
    property_id: UUID = Field(validation_alias=AliasChoices("propertyId", "property_id"))
    date: date_type = Field(validation_alias=AliasChoices("date", "requestedDate", "requested_date"))
    time: str = Field(validation_alias=AliasChoices("time", "requestedTime", "requested_time"))
    note: str = Field(default="", max_length=2000, validation_alias=AliasChoices("note", "message"))

    @field_validator("time")
    @classmethod
    def validate_time(cls, value: str) -> str:
        value = value.strip()
        parts = value.split(":")
        if len(parts) != 2 or not all(part.isdigit() for part in parts):
            raise ValueError("L’heure doit être au format HH:MM.")
        hour, minute = int(parts[0]), int(parts[1])
        if not (0 <= hour <= 23 and 0 <= minute <= 59):
            raise ValueError("Heure invalide.")
        return f"{hour:02d}:{minute:02d}"


class VisitStatusIn(APIModel):
    status: str

    @field_validator("status")
    @classmethod
    def normalize(cls, value: str) -> str:
        return "declined" if value == "rejected" else value


class VisitOut(APIModel):
    id: UUID
    property_id: UUID
    owner_id: UUID
    client_id: UUID
    client_name: str = ""
    client_phone: str = ""
    owner_name: str = ""
    property_title: str = ""
    property_reference: str = ""
    date: date_type
    time: str
    note: str = ""
    status: str = "pending"
    created_at: datetime | None = None
    updated_at: datetime | None = None
