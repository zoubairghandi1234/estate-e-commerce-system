from __future__ import annotations

import random
import uuid
from datetime import UTC, datetime
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.category import Category
from app.models.city import City
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.models.recent_view import RecentView
from app.models.user import User

CITY_PREFIX = {
    "casablanca": "CAS",
    "rabat": "RAB",
    "marrakech": "MAR",
    "tanger": "TAN",
    "agadir": "AGA",
    "fes": "FES",
    "mohammedia": "MOH",
}

OWNER_STATUSES = {"sold", "rented"}
ADMIN_STATUSES = {
    "draft",
    "pending",
    "published",
    "rejected",
    "changes_requested",
    "sold",
    "rented",
    "archived",
    "suspended",
}


def resolve_category(db: Session, value: str | None) -> Category:
    if not value:
        raise HTTPException(status_code=422, detail="La catégorie est requise.")
    key = value.strip()
    category = db.scalar(select(Category).where((Category.slug == key.lower()) | (Category.name == key)))
    if not category:
        raise HTTPException(status_code=422, detail="Catégorie inconnue.")
    return category


def resolve_city(db: Session, slug: str | None = None, name: str | None = None) -> City:
    city = None
    if slug:
        city = db.scalar(select(City).where((City.slug == slug.lower()) | (City.name == slug)))
    if not city and name:
        city = db.scalar(select(City).where((City.name == name) | (City.slug == name.lower())))
    if not city:
        raise HTTPException(status_code=422, detail="Ville inconnue.")
    return city


def build_reference(db: Session, city: City) -> str:
    prefix = CITY_PREFIX.get(city.slug, city.slug[:3].upper())
    for _ in range(40):
        reference = f"REF-{prefix}-{random.randint(100, 999)}"
        if not db.scalar(select(Property.id).where(Property.reference == reference)):
            return reference
    return f"REF-{prefix}-{uuid.uuid4().hex[:6].upper()}"


def _get_property(db: Session, property_id: uuid.UUID) -> Property:
    property = db.scalar(
        select(Property)
        .where(Property.id == property_id)
        .options(
            selectinload(Property.images),
            selectinload(Property.owner),
            selectinload(Property.category),
            selectinload(Property.city),
        )
        .execution_options(populate_existing=True)
    )
    if not property:
        raise HTTPException(status_code=404, detail="Bien introuvable.")
    return property


def get_property_any(db: Session, property_id: uuid.UUID) -> Property:
    return _get_property(db, property_id)


def get_property_for_read(db: Session, property_id: uuid.UUID, user: User | None) -> Property:
    property = _get_property(db, property_id)
    if property.status != "published":
        if not user or (user.role != "admin" and property.owner_id != user.id):
            raise HTTPException(status_code=404, detail="Bien introuvable.")
    return property


def sync_images(db: Session, property: Property, urls: list[str] | None) -> None:
    if urls is None:
        return
    if len(urls) > 10:
        raise HTTPException(status_code=422, detail="10 photos maximum par annonce.")
    existing = {image.image_path: image for image in property.images}
    for index, url in enumerate(urls):
        if url in existing:
            image = existing.pop(url)
            image.sort_order = index
            image.is_cover = index == 0
        else:
            db.add(
                PropertyImage(
                    property_id=property.id,
                    image_path=url,
                    is_cover=index == 0,
                    sort_order=index,
                )
            )
    for image in existing.values():
        db.delete(image)


def _apply_payload(property: Property, payload: dict, owner: User) -> None:
    simple_fields = (
        "title",
        "description",
        "property_type",
        "district",
        "address",
        "price",
        "bedrooms",
        "bathrooms",
        "total_floors",
        "year_built",
        "condition",
        "furnished",
        "title_deed",
        "contact_name",
        "contact_phone",
        "contact_email",
        "latitude",
        "longitude",
        "featured",
        "verified",
    )
    for field in simple_fields:
        if field in payload and payload[field] is not None:
            setattr(property, field, payload[field])
    if "surface" in payload and payload["surface"] is not None:
        property.surface_area = payload["surface"]
    if "floor_number" in payload and payload["floor_number"] is not None:
        property.floor = payload["floor_number"]
    if "floor" in payload and payload["floor"]:
        property.floor_label = str(payload["floor"])
    if "transaction" in payload and payload["transaction"]:
        property.transaction_type = payload["transaction"]
    if "amenities" in payload and payload["amenities"] is not None:
        property.amenities = payload["amenities"]
    for flag in ("parking", "elevator", "terrace", "garden", "swimming_pool"):
        if payload.get(flag) is not None:
            setattr(property, flag, payload[flag])
    if not property.contact_name:
        property.contact_name = owner.full_name
    if not property.contact_phone:
        property.contact_phone = owner.phone
    if not property.contact_email:
        property.contact_email = owner.email
    if not property.floor_label and property.floor is not None:
        property.floor_label = "Rez-de-chaussée" if property.floor == 0 else f"{property.floor}e étage"


def create_property(db: Session, owner: User, payload: dict, status: str = "draft") -> Property:
    if status not in {"draft", "pending"}:
        status = "draft"
    category = resolve_category(db, payload.get("category") or payload.get("property_type"))
    city = resolve_city(db, payload.get("city_id"), payload.get("city"))
    property = Property(
        reference=build_reference(db, city),
        owner_id=owner.id,
        category_id=category.id,
        city_id=city.id,
        title=payload["title"],
        description=payload.get("description", ""),
        transaction_type=payload.get("transaction", "sale"),
        property_type=payload.get("property_type") or category.slug,
        price=payload.get("price") or Decimal("0"),
        status=status,
        submitted_at=datetime.now(UTC) if status == "pending" else None,
        contact_name=owner.full_name,
        contact_phone=owner.phone,
        contact_email=owner.email,
    )
    db.add(property)
    db.flush()
    _apply_payload(property, payload, owner)
    sync_images(db, property, payload.get("images"))
    db.commit()
    return _get_property(db, property.id)


def update_property(db: Session, user: User, property_id: uuid.UUID, payload: dict) -> Property:
    property = _get_property(db, property_id)
    if user.role != "admin" and property.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Cette annonce ne vous appartient pas.")
    if payload.get("category") is not None:
        property.category_id = resolve_category(db, payload["category"]).id
    if payload.get("city_id") is not None or payload.get("city") is not None:
        property.city_id = resolve_city(db, payload.get("city_id"), payload.get("city")).id
    _apply_payload(property, payload, property.owner)
    sync_images(db, property, payload.get("images"))
    if user.role == "owner" and property.status == "published":
        property.status = "pending"
        property.submitted_at = datetime.now(UTC)
        property.rejection_reason = None
        property.admin_note = None
    db.commit()
    return _get_property(db, property.id)


def delete_property(db: Session, user: User, property_id: uuid.UUID) -> None:
    property = _get_property(db, property_id)
    if user.role != "admin" and property.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Cette annonce ne vous appartient pas.")
    if user.role == "owner" and property.status in {"published", "sold", "rented"}:
        raise HTTPException(status_code=400, detail="Une annonce publiée ne peut pas être supprimée. Archivez-la.")
    db.delete(property)
    db.commit()


def submit_property(db: Session, user: User, property_id: uuid.UUID) -> Property:
    property = _get_property(db, property_id)
    if user.role != "admin" and property.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Cette annonce ne vous appartient pas.")
    if property.status not in {"draft", "rejected", "changes_requested", "pending", "published"}:
        raise HTTPException(status_code=400, detail="Cette annonce ne peut pas être soumise dans son état actuel.")
    if property.status in {"draft", "rejected", "changes_requested", "published"}:
        property.status = "pending"
        property.submitted_at = datetime.now(UTC)
        property.rejection_reason = None
        property.admin_note = None
        db.commit()
    return _get_property(db, property.id)


def approve_property(db: Session, property_id: uuid.UUID, note: str | None = None) -> Property:
    property = _get_property(db, property_id)
    property.status = "published"
    property.verified = True
    property.published_at = datetime.now(UTC)
    property.rejection_reason = None
    property.admin_note = note
    db.commit()
    return _get_property(db, property.id)


def reject_property(db: Session, property_id: uuid.UUID, reason: str) -> Property:
    property = _get_property(db, property_id)
    if property.status not in {"pending", "changes_requested"}:
        raise HTTPException(status_code=400, detail="Seule une annonce en attente peut être rejetée.")
    property.status = "rejected"
    property.rejection_reason = reason
    property.admin_note = None
    db.commit()
    return _get_property(db, property.id)


def request_changes(db: Session, property_id: uuid.UUID, message: str) -> Property:
    property = _get_property(db, property_id)
    if property.status not in {"pending", "published"}:
        raise HTTPException(
            status_code=400, detail="Seule une annonce en attente ou publiée peut recevoir une demande de modification."
        )
    property.status = "changes_requested"
    property.admin_note = message
    db.commit()
    return _get_property(db, property.id)


def set_status(db: Session, user: User, property_id: uuid.UUID, status: str) -> Property:
    property = _get_property(db, property_id)
    if user.role == "owner":
        if property.owner_id != user.id:
            raise HTTPException(status_code=403, detail="Cette annonce ne vous appartient pas.")
        if status not in OWNER_STATUSES:
            raise HTTPException(status_code=403, detail="Un propriétaire ne peut que marquer un bien vendu ou loué.")
    elif status not in ADMIN_STATUSES:
        raise HTTPException(status_code=422, detail="Statut invalide.")
    property.status = status
    if status == "published":
        property.published_at = datetime.now(UTC)
        property.verified = True
    db.commit()
    return _get_property(db, property.id)


def _base_query():
    return select(Property).options(
        selectinload(Property.images),
        selectinload(Property.owner),
        selectinload(Property.category),
        selectinload(Property.city),
    )


def search_properties(db: Session, params: dict, *, public_only: bool) -> dict:
    stmt = _base_query().join(City, Property.city_id == City.id)
    if public_only:
        stmt = stmt.where(Property.status == "published")
    status = params.get("status")
    if not public_only and status and status != "all":
        stmt = stmt.where(Property.status == status)
    transaction = params.get("transaction")
    if transaction:
        normalized = {"achat": "sale", "sale": "sale", "location": "rent", "rent": "rent"}.get(
            transaction.lower(), transaction
        )
        stmt = stmt.where(Property.transaction_type == normalized)
    if params.get("city"):
        city_key = params["city"].strip()
        stmt = stmt.where(
            or_(
                City.slug == city_key.lower(),
                City.name.ilike(city_key),
            )
        )
    if params.get("district"):
        stmt = stmt.where(Property.district.ilike(f"%{params['district'].strip()}%"))
    if params.get("category"):
        stmt = stmt.join(Category, Property.category_id == Category.id).where(
            or_(Category.slug == params["category"].lower(), Category.name == params["category"])
        )
    if params.get("min_price") is not None:
        stmt = stmt.where(Property.price >= params["min_price"])
    if params.get("max_price") is not None:
        stmt = stmt.where(Property.price <= params["max_price"])
    if params.get("bedrooms"):
        stmt = stmt.where(Property.bedrooms >= params["bedrooms"])
    if params.get("bathrooms"):
        stmt = stmt.where(Property.bathrooms >= params["bathrooms"])
    if params.get("min_surface") is not None:
        stmt = stmt.where(Property.surface_area >= params["min_surface"])
    if params.get("max_surface") is not None:
        stmt = stmt.where(Property.surface_area <= params["max_surface"])
    if params.get("furnished") is not None:
        stmt = stmt.where(Property.furnished.is_(params["furnished"]))
    if params.get("parking") is not None:
        stmt = stmt.where(Property.parking.is_(params["parking"]))
    if params.get("featured") is not None:
        stmt = stmt.where(Property.featured.is_(params["featured"]))
    if params.get("owner_id"):
        stmt = stmt.where(Property.owner_id == params["owner_id"])
    amenities = params.get("amenities")
    if amenities:
        if isinstance(amenities, str):
            amenities = [item.strip() for item in amenities.split(",") if item.strip()]
        if amenities:
            stmt = stmt.where(Property.amenities.contains(amenities))
    query = (params.get("q") or "").strip()
    if query:
        like = f"%{query}%"
        stmt = stmt.where(
            or_(
                Property.title.ilike(like),
                Property.description.ilike(like),
                Property.reference.ilike(like),
                Property.district.ilike(like),
                Property.address.ilike(like),
                City.name.ilike(like),
            )
        )

    count_stmt = select(func.count()).select_from(stmt.order_by(None).subquery())
    total = db.scalar(count_stmt) or 0

    sort = params.get("sort") or "recent"
    if sort == "price-asc":
        stmt = stmt.order_by(Property.price.asc())
    elif sort == "price-desc":
        stmt = stmt.order_by(Property.price.desc())
    elif sort == "surface-desc":
        stmt = stmt.order_by(Property.surface_area.desc())
    else:
        stmt = stmt.order_by(Property.created_at.desc())

    page = max(1, int(params.get("page") or 1))
    per_page = min(100, max(1, int(params.get("per_page") or 12)))
    total_pages = max(1, -(-total // per_page))
    page = min(page, total_pages)
    items = db.scalars(stmt.offset((page - 1) * per_page).limit(per_page)).unique().all()
    return {
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": total_pages,
    }


def owner_properties(db: Session, owner_id: uuid.UUID, status: str | None = None) -> list[Property]:
    stmt = _base_query().where(Property.owner_id == owner_id).order_by(Property.created_at.desc())
    if status and status != "all":
        stmt = stmt.where(Property.status == status)
    return list(db.scalars(stmt).unique().all())


def increment_views(db: Session, property_id: uuid.UUID, user: User | None) -> Property:
    property = _get_property(db, property_id)
    property.views = (property.views or 0) + 1
    if user:
        existing = db.scalar(
            select(RecentView).where(RecentView.user_id == user.id, RecentView.property_id == property.id)
        )
        if existing:
            existing.viewed_at = datetime.now(UTC)
        else:
            db.add(RecentView(user_id=user.id, property_id=property.id))
    db.commit()
    return property


def status_counts(db: Session, owner_id: uuid.UUID | None = None) -> dict[str, int]:
    stmt = select(Property.status, func.count()).group_by(Property.status)
    if owner_id:
        stmt = stmt.where(Property.owner_id == owner_id)
    counts = {status: count for status, count in db.execute(stmt).all()}
    result = {status: counts.get(status, 0) for status in ADMIN_STATUSES}
    result["total"] = sum(counts.values())
    return result
