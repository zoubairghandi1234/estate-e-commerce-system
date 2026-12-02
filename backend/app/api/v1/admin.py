from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.api.v1.properties import _search_params
from app.db.session import get_db
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.report import Report
from app.models.user import User
from app.models.visit import Visit
from app.schemas.common import MessageOut, Page
from app.schemas.property import (
    ApproveIn,
    PropertyOut,
    RejectIn,
    RequestChangesIn,
)
from app.schemas.user import AdminUserUpdateIn, ClientStatsOut, OwnerStatsOut, UserOut, UserRoleIn, UserStatusIn
from app.services import property_service, user_service
from app.services.serializers import property_out, user_out

router = APIRouter(prefix="/admin", tags=["administration"])


@router.get("/properties", response_model=Page[PropertyOut])
def all_properties(
    params: dict = Depends(_search_params), db: Session = Depends(get_db), _: User = Depends(require_admin)
):
    result = property_service.search_properties(db, params, public_only=False)
    return {
        "items": [property_out(item) for item in result["items"]],
        "total": result["total"],
        "page": result["page"],
        "per_page": result["per_page"],
        "total_pages": result["total_pages"],
    }


@router.get("/properties/pending", response_model=list[PropertyOut])
def pending_properties(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    rows = (
        db.scalars(
            select(Property)
            .where(Property.status == "pending")
            .order_by(Property.submitted_at.asc().nulls_last(), Property.created_at.asc())
        )
        .unique()
        .all()
    )
    return [property_out(item) for item in rows]


@router.get("/properties/{property_id}/review", response_model=PropertyOut)
def review_property(property_id: uuid.UUID, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    property = property_service.get_property_any(db, property_id)
    return property_out(property)


@router.post("/properties/{property_id}/approve", response_model=PropertyOut)
def approve(
    property_id: uuid.UUID, payload: ApproveIn, db: Session = Depends(get_db), _: User = Depends(require_admin)
):
    return property_out(property_service.approve_property(db, property_id, payload.note))


@router.post("/properties/{property_id}/reject", response_model=PropertyOut)
def reject(property_id: uuid.UUID, payload: RejectIn, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return property_out(property_service.reject_property(db, property_id, payload.reason))


@router.post("/properties/{property_id}/request-changes", response_model=PropertyOut)
def ask_changes(
    property_id: uuid.UUID,
    payload: RequestChangesIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return property_out(property_service.request_changes(db, property_id, payload.message))


@router.get("/stats", response_model=dict)
def stats(db: Session = Depends(get_db), _: User = Depends(require_admin)) -> dict[str, Any]:
    def count(model, *conditions):
        stmt = select(func.count()).select_from(model)
        for condition in conditions:
            stmt = stmt.where(condition)
        return db.scalar(stmt) or 0

    return {
        "users": count(User),
        "owners": count(User, User.role == "owner"),
        "clients": count(User, User.role == "client"),
        "properties": count(Property),
        "published": count(Property, Property.status == "published"),
        "pending": count(Property, Property.status == "pending"),
        "rejected": count(Property, Property.status == "rejected"),
        "inquiries": count(Inquiry),
        "visits": count(Visit),
        "reports": count(Report, Report.status == "open"),
        "views": db.scalar(select(func.coalesce(func.sum(Property.views), 0))) or 0,
    }


@router.get("/users", response_model=list[UserOut])
def list_users(
    role: str | None = None,
    status: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return [user_out(item) for item in user_service.list_users(db, role=role, status=status, query=q)]


@router.get("/users/{user_id}", response_model=UserOut)
def get_user(user_id: uuid.UUID, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return user_out(user_service.get_user(db, user_id))


@router.put("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: uuid.UUID,
    payload: AdminUserUpdateIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return user_out(user_service.update_user(db, user_id, payload.model_dump(exclude_unset=True)))


@router.patch("/users/{user_id}/status", response_model=UserOut)
def update_status(
    user_id: uuid.UUID,
    payload: UserStatusIn,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return user_out(user_service.set_user_status(db, user_id, payload.status, admin))


@router.patch("/users/{user_id}/role", response_model=UserOut)
def update_role(
    user_id: uuid.UUID,
    payload: UserRoleIn,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return user_out(user_service.set_user_role(db, user_id, payload.role, admin))


@router.delete("/users/{user_id}", response_model=MessageOut)
def delete_user(user_id: uuid.UUID, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    user_service.delete_user(db, user_id, admin)
    return {"detail": "Utilisateur supprimé."}


@router.get("/owners", response_model=list[OwnerStatsOut])
def owners(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return [
        {
            **user_out(row["owner"]),
            "property_count": row["property_count"],
            "published_count": row["published_count"],
            "pending_count": row["pending_count"],
        }
        for row in user_service.owner_stats(db)
    ]


@router.get("/clients", response_model=list[ClientStatsOut])
def clients(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return [
        {
            **user_out(row["client"]),
            "inquiry_count": row["inquiry_count"],
            "visit_count": row["visit_count"],
            "favorite_count": row["favorite_count"],
        }
        for row in user_service.client_stats(db)
    ]
