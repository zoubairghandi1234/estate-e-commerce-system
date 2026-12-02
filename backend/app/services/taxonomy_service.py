from __future__ import annotations

import re
import unicodedata
import uuid

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.city import City
from app.models.property import Property


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-")
    return slug or uuid.uuid4().hex[:8]


def published_counts_by_category(db: Session) -> dict[uuid.UUID, int]:
    return dict(
        db.execute(
            select(Property.category_id, func.count())
            .where(Property.status == "published")
            .group_by(Property.category_id)
        ).all()
    )


def published_counts_by_city(db: Session) -> dict[uuid.UUID, int]:
    return dict(
        db.execute(
            select(Property.city_id, func.count()).where(Property.status == "published").group_by(Property.city_id)
        ).all()
    )


def list_categories(db: Session) -> list[tuple[Category, int]]:
    counts = published_counts_by_category(db)
    categories = db.scalars(select(Category).order_by(Category.name)).all()
    return [(category, counts.get(category.id, 0)) for category in categories]


def list_cities(db: Session) -> list[tuple[City, int]]:
    counts = published_counts_by_city(db)
    cities = db.scalars(select(City).order_by(City.name)).all()
    return [(city, counts.get(city.id, 0)) for city in cities]


def get_category(db: Session, identifier: str) -> Category:
    category = None
    try:
        category = db.get(Category, uuid.UUID(identifier))
    except ValueError:
        pass
    if not category:
        category = db.scalar(select(Category).where(Category.slug == identifier.lower()))
    if not category:
        raise HTTPException(status_code=404, detail="Catégorie introuvable.")
    return category


def get_city(db: Session, identifier: str) -> City:
    city = None
    try:
        city = db.get(City, uuid.UUID(identifier))
    except ValueError:
        pass
    if not city:
        city = db.scalar(select(City).where(City.slug == identifier.lower()))
    if not city:
        raise HTTPException(status_code=404, detail="Ville introuvable.")
    return city


def create_category(db: Session, payload: dict) -> Category:
    name = (payload.get("label") or payload.get("name") or "").strip()
    if len(name) < 2:
        raise HTTPException(status_code=422, detail="Le nom de la catégorie est requis.")
    slug = slugify(name)
    if db.scalar(select(Category.id).where(Category.slug == slug)):
        raise HTTPException(status_code=409, detail="Cette catégorie existe déjà.")
    category = Category(
        name=name,
        slug=slug,
        plural=payload.get("plural") or f"{name}s",
        icon=payload.get("icon") or "home",
        description=payload.get("description") or "",
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def update_category(db: Session, identifier: str, payload: dict) -> Category:
    category = get_category(db, identifier)
    name = payload.get("label") or payload.get("name")
    if name:
        category.name = name
        new_slug = slugify(name)
        if new_slug != category.slug and db.scalar(select(Category.id).where(Category.slug == new_slug)):
            raise HTTPException(status_code=409, detail="Cette catégorie existe déjà.")
        category.slug = new_slug
    for field in ("plural", "icon", "description"):
        if payload.get(field) is not None:
            setattr(category, field, payload[field])
    if payload.get("is_active") is not None:
        category.is_active = payload["is_active"]
    db.commit()
    db.refresh(category)
    return category


def delete_category(db: Session, identifier: str) -> None:
    category = get_category(db, identifier)
    referenced = db.scalar(select(func.count()).select_from(Property).where(Property.category_id == category.id)) or 0
    if referenced:
        raise HTTPException(
            status_code=409, detail="Cette catégorie est utilisée par des annonces et ne peut pas être supprimée."
        )
    db.delete(category)
    db.commit()


def create_city(db: Session, payload: dict) -> City:
    name = (payload.get("name") or "").strip()
    if len(name) < 2:
        raise HTTPException(status_code=422, detail="Le nom de la ville est requis.")
    slug = slugify(name)
    if db.scalar(select(City.id).where(City.slug == slug)):
        raise HTTPException(status_code=409, detail="Cette ville existe déjà.")
    districts = payload.get("districts") or []
    if isinstance(districts, str):
        districts = [item.strip() for item in districts.split(",") if item.strip()]
    city = City(
        name=name,
        slug=slug,
        region=payload.get("region") or "Maroc",
        image=payload.get("image") or "/images/cities/casablanca.jpg",
        districts=districts,
    )
    db.add(city)
    db.commit()
    db.refresh(city)
    return city


def update_city(db: Session, identifier: str, payload: dict) -> City:
    city = get_city(db, identifier)
    if payload.get("name"):
        city.name = payload["name"]
        new_slug = slugify(payload["name"])
        if new_slug != city.slug and db.scalar(select(City.id).where(City.slug == new_slug)):
            raise HTTPException(status_code=409, detail="Cette ville existe déjà.")
        city.slug = new_slug
    for field in ("region", "image"):
        if payload.get(field) is not None:
            setattr(city, field, payload[field])
    if payload.get("districts") is not None:
        districts = payload["districts"]
        if isinstance(districts, str):
            districts = [item.strip() for item in districts.split(",") if item.strip()]
        city.districts = districts
    if payload.get("is_active") is not None:
        city.is_active = payload["is_active"]
    db.commit()
    db.refresh(city)
    return city


def delete_city(db: Session, identifier: str) -> None:
    city = get_city(db, identifier)
    referenced = db.scalar(select(func.count()).select_from(Property).where(Property.city_id == city.id)) or 0
    if referenced:
        raise HTTPException(
            status_code=409, detail="Cette ville est utilisée par des annonces et ne peut pas être supprimée."
        )
    db.delete(city)
    db.commit()
