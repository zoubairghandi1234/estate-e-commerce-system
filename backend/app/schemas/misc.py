from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import AliasChoices, Field

from app.schemas.common import APIModel
from app.schemas.property import PropertyOut


class ReportCreateIn(APIModel):
    property_id: UUID = Field(validation_alias=AliasChoices("propertyId", "property_id"))
    reason: str = Field(min_length=2, max_length=120)
    details: str = Field(default="", max_length=4000)


class ReportStatusIn(APIModel):
    status: str


class ReportOut(APIModel):
    id: UUID
    property_id: UUID
    reporter_id: UUID
    reporter_name: str = ""
    reason: str = ""
    details: str = ""
    status: str = "open"
    created_at: datetime | None = None
    resolved_at: datetime | None = None
    property: PropertyOut | None = None


class SettingsOut(APIModel):
    site_name: str = "MAROC IMMO"
    support_email: str = "contact@marocimmo.ma"
    support_phone: str = "+212 5 22 48 90 00"
    auto_approve: bool = False
    email_notifications: bool = True
    inquiry_alerts: bool = True
    moderation_alerts: bool = True
    default_city: str = "Casablanca"


class SettingsUpdateIn(APIModel):
    site_name: str | None = None
    support_email: str | None = None
    support_phone: str | None = None
    auto_approve: bool | None = None
    email_notifications: bool | None = None
    inquiry_alerts: bool | None = None
    moderation_alerts: bool | None = None
    default_city: str | None = None


class DashboardOut(APIModel):
    data: dict[str, Any] = Field(default_factory=dict)
