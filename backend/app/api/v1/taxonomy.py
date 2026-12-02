from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageOut
from app.schemas.taxonomy import (
    CategoryCreateIn,
    CategoryOut,
    CategoryUpdateIn,
    CityCreateIn,
    CityOut,
    CityUpdateIn,
)
from app.services import taxonomy_service
from app.services.serializers import category_out, city_out

router = APIRouter(tags=["taxonomies"])


@router.get("/categories", response_model=list[CategoryOut])
def categories(db: Session = Depends(get_db)):
    return [category_out(category, count) for category, count in taxonomy_service.list_categories(db)]


@router.get("/cities", response_model=list[CityOut])
def cities(db: Session = Depends(get_db)):
    return [city_out(city, count) for city, count in taxonomy_service.list_cities(db)]


@router.post("/admin/categories", response_model=CategoryOut, status_code=201)
def create_category(
    payload: CategoryCreateIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return category_out(taxonomy_service.create_category(db, payload.model_dump()))


@router.put("/admin/categories/{identifier}", response_model=CategoryOut)
def update_category(
    identifier: str,
    payload: CategoryUpdateIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return category_out(taxonomy_service.update_category(db, identifier, payload.model_dump(exclude_unset=True)))


@router.delete("/admin/categories/{identifier}", response_model=MessageOut)
def delete_category(identifier: str, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    taxonomy_service.delete_category(db, identifier)
    return {"detail": "Catégorie supprimée."}


@router.post("/admin/cities", response_model=CityOut, status_code=201)
def create_city(payload: CityCreateIn, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return city_out(taxonomy_service.create_city(db, payload.model_dump()))


@router.put("/admin/cities/{identifier}", response_model=CityOut)
def update_city(
    identifier: str,
    payload: CityUpdateIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return city_out(taxonomy_service.update_city(db, identifier, payload.model_dump(exclude_unset=True)))


@router.delete("/admin/cities/{identifier}", response_model=MessageOut)
def delete_city(identifier: str, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    taxonomy_service.delete_city(db, identifier)
    return {"detail": "Ville supprimée."}
