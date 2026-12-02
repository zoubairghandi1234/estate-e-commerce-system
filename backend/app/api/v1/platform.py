from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.misc import (
    ReportCreateIn,
    ReportOut,
    ReportStatusIn,
    SettingsOut,
    SettingsUpdateIn,
)
from app.services import platform_service
from app.services.serializers import report_out

router = APIRouter(tags=["platform"])


@router.post("/reports", response_model=ReportOut, status_code=201)
def create_report(payload: ReportCreateIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    report = platform_service.create_report(db, user, payload.property_id, payload.reason, payload.details)
    return report_out(report)


@router.get("/admin/reports", response_model=list[ReportOut])
def list_reports(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return [report_out(report) for report in platform_service.list_reports(db)]


@router.put("/admin/reports/{report_id}/status", response_model=ReportOut)
def set_report_status(
    report_id: uuid.UUID,
    payload: ReportStatusIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return report_out(platform_service.set_report_status(db, report_id, payload.status))


@router.get("/settings", response_model=SettingsOut)
def get_settings(db: Session = Depends(get_db)):
    return platform_service.get_settings(db)


@router.put("/admin/settings", response_model=SettingsOut)
def update_settings(
    payload: SettingsUpdateIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return platform_service.update_settings(db, payload.model_dump(exclude_unset=True))
