from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_optional_user, require_owner_or_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageOut, Page
from app.schemas.property import (
    PropertyCreateIn,
    PropertyOut,
    PropertyStatusIn,
    PropertyUpdateIn,
)
from app.services import property_service
from app.services.serializers import property_out

router = APIRouter(tags=["properties"])


def _search_params(
    transaction: str | None = None,
    city: str | None = None,
    district: str | None = None,
    category: str | None = None,
    min_price: float | None = Query(None, alias="minPrice", ge=0),
    max_price: float | None = Query(None, alias="maxPrice", ge=0),
    bedrooms: int | None = Query(None, ge=0),
    bathrooms: int | None = Query(None, ge=0),
    min_surface: float | None = Query(None, alias="minSurface", ge=0),
    max_surface: float | None = Query(None, alias="maxSurface", ge=0),
    furnished: bool | None = None,
    parking: bool | None = None,
    amenities: str | None = None,
    q: str | None = None,
    sort: str = "recent",
    page: int = Query(1, ge=1),
    per_page: int = Query(12, alias="perPage", ge=1, le=100),
    featured: bool | None = None,
    status: str | None = None,
) -> dict:
    return {
        "transaction": transaction,
        "city": city,
        "district": district,
        "category": category,
        "min_price": min_price,
        "max_price": max_price,
        "bedrooms": bedrooms,
        "bathrooms": bathrooms,
        "min_surface": min_surface,
        "max_surface": max_surface,
        "furnished": furnished,
        "parking": parking,
        "amenities": amenities,
        "q": q,
        "sort": sort,
        "page": page,
        "per_page": per_page,
        "featured": featured,
        "status": status,
    }


@router.get("/properties", response_model=Page[PropertyOut])
def search_properties(params: dict = Depends(_search_params), db: Session = Depends(get_db)):
    result = property_service.search_properties(db, params, public_only=True)
    return {
        "items": [property_out(item) for item in result["items"]],
        "total": result["total"],
        "page": result["page"],
        "per_page": result["per_page"],
        "total_pages": result["total_pages"],
    }


@router.get("/properties/{property_id}", response_model=PropertyOut)
def get_property(
    property_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    return property_out(property_service.get_property_for_read(db, property_id, user))


@router.post("/properties/{property_id}/view", response_model=PropertyOut)
def record_view(
    property_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    return property_out(property_service.increment_views(db, property_id, user))


@router.post("/properties", response_model=PropertyOut, status_code=201)
def create_property(
    payload: PropertyCreateIn,
    status: str = Query("draft"),
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    data = payload.model_dump()
    data["images"] = payload.images
    property = property_service.create_property(db, user, data, status=status)
    return property_out(property)


@router.put("/properties/{property_id}", response_model=PropertyOut)
def update_property(
    property_id: uuid.UUID,
    payload: PropertyUpdateIn,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    property = property_service.update_property(db, user, property_id, payload.model_dump(exclude_unset=True))
    return property_out(property)


@router.delete("/properties/{property_id}", response_model=MessageOut)
def delete_property(
    property_id: uuid.UUID,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    property_service.delete_property(db, user, property_id)
    return {"detail": "Annonce supprimée."}


@router.post("/properties/{property_id}/submit", response_model=PropertyOut)
def submit_property(
    property_id: uuid.UUID,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    return property_out(property_service.submit_property(db, user, property_id))


@router.post("/properties/{property_id}/resubmit", response_model=PropertyOut)
def resubmit_property(
    property_id: uuid.UUID,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    return property_out(property_service.submit_property(db, user, property_id))


@router.patch("/properties/{property_id}/status", response_model=PropertyOut)
def set_property_status(
    property_id: uuid.UUID,
    payload: PropertyStatusIn,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    return property_out(property_service.set_status(db, user, property_id, payload.status))


@router.get("/owner/properties", response_model=list[PropertyOut])
def owner_properties(
    status: str | None = None,
    user: User = Depends(require_owner_or_admin),
    db: Session = Depends(get_db),
):
    items = property_service.owner_properties(db, user.id, status)
    return [property_out(item) for item in items]


@router.get("/owner/properties/pending", response_model=list[PropertyOut])
def owner_pending(user: User = Depends(require_owner_or_admin), db: Session = Depends(get_db)):
    return [property_out(item) for item in property_service.owner_properties(db, user.id, "pending")]


@router.get("/owner/properties/published", response_model=list[PropertyOut])
def owner_published(user: User = Depends(require_owner_or_admin), db: Session = Depends(get_db)):
    return [property_out(item) for item in property_service.owner_properties(db, user.id, "published")]


@router.get("/owner/properties/rejected", response_model=list[PropertyOut])
def owner_rejected(user: User = Depends(require_owner_or_admin), db: Session = Depends(get_db)):
    items = property_service.owner_properties(db, user.id)
    return [property_out(item) for item in items if item.status in {"rejected", "changes_requested"}]


@router.get("/owner/stats", response_model=dict)
def owner_stats(user: User = Depends(require_owner_or_admin), db: Session = Depends(get_db)):
    counts = property_service.status_counts(db, user.id)
    return counts


@router.get("/me/properties", response_model=list[PropertyOut])
def my_properties(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [property_out(item) for item in property_service.owner_properties(db, user.id)]
