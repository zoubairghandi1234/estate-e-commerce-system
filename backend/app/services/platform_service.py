from __future__ import annotations

import uuid
from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.property import Property
from app.models.report import Report
from app.models.setting import PlatformSetting
from app.models.user import User

REPORT_STATUSES = {"open", "resolved", "dismissed"}

SETTINGS_DEFAULTS: dict[str, object] = {
    "site_name": "MAROC IMMO",
    "support_email": "contact@marocimmo.ma",
    "support_phone": "+212 5 22 48 90 00",
    "auto_approve": False,
    "email_notifications": True,
    "inquiry_alerts": True,
    "moderation_alerts": True,
    "default_city": "Casablanca",
}


def create_report(db: Session, user: User, property_id: uuid.UUID, reason: str, details: str) -> Report:
    property = db.get(Property, property_id)
    if not property or property.status != "published":
        raise HTTPException(status_code=404, detail="Bien introuvable ou non disponible.")
    report = Report(
        property_id=property.id,
        reporter_id=user.id,
        reporter_name=user.full_name,
        reason=reason,
        details=details or "",
        status="open",
    )
    db.add(report)
    db.commit()
    return get_report(db, report.id)


def get_report(db: Session, report_id: uuid.UUID) -> Report:
    report = db.scalar(
        select(Report)
        .where(Report.id == report_id)
        .options(
            selectinload(Report.property).selectinload(Property.images),
            selectinload(Report.property).selectinload(Property.owner),
            selectinload(Report.property).selectinload(Property.category),
            selectinload(Report.property).selectinload(Property.city),
        )
    )
    if not report:
        raise HTTPException(status_code=404, detail="Signalement introuvable.")
    return report


def list_reports(db: Session) -> list[Report]:
    return list(
        db.scalars(
            select(Report)
            .options(
                selectinload(Report.property).selectinload(Property.images),
                selectinload(Report.property).selectinload(Property.owner),
                selectinload(Report.property).selectinload(Property.category),
                selectinload(Report.property).selectinload(Property.city),
            )
            .order_by(Report.created_at.desc())
        )
        .unique()
        .all()
    )


def set_report_status(db: Session, report_id: uuid.UUID, status: str) -> Report:
    if status not in REPORT_STATUSES:
        raise HTTPException(status_code=422, detail="Statut invalide.")
    report = get_report(db, report_id)
    report.status = status
    report.resolved_at = datetime.now(UTC) if status != "open" else None
    db.commit()
    return get_report(db, report_id)


def get_settings(db: Session) -> dict[str, object]:
    values = dict(SETTINGS_DEFAULTS)
    for row in db.scalars(select(PlatformSetting)).all():
        if row.key in values:
            values[row.key] = row.value
    return values


def update_settings(db: Session, payload: dict) -> dict[str, object]:
    for key, value in payload.items():
        if key not in SETTINGS_DEFAULTS or value is None:
            continue
        row = db.get(PlatformSetting, key)
        if row:
            row.value = value
        else:
            db.add(PlatformSetting(key=key, value=value))
    db.commit()
    return get_settings(db)
