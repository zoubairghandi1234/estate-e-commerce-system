from __future__ import annotations

import json
import uuid
from datetime import UTC, datetime, timedelta
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.category import Category
from app.models.city import City
from app.models.favorite import Favorite
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.models.recent_view import RecentView
from app.models.report import Report
from app.models.setting import PlatformSetting
from app.models.user import User
from app.models.visit import Visit

DATA_FILE = Path(__file__).with_name("seed_data.json")


def _dt(value: str | None) -> datetime | None:
    if not value:
        return None
    return datetime.fromisoformat(value).replace(tzinfo=UTC)


def _date(value: str):
    return datetime.fromisoformat(value).date()


def load_seed() -> dict:
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def seed_database(db: Session, data: dict | None = None) -> dict:
    data = data or load_seed()
    summary = {
        "users": 0,
        "categories": 0,
        "cities": 0,
        "properties": 0,
        "inquiries": 0,
        "visits": 0,
        "favorites": 0,
        "recent_views": 0,
        "reports": 0,
        "settings": 0,
    }

    # Users -----------------------------------------------------------------
    user_ids: dict[str, uuid.UUID] = {}
    for item in data["users"]:
        user = db.scalar(select(User).where(User.email == item["email"].lower()))
        if not user:
            member_since = int(item.get("memberSince") or datetime.now(UTC).year)
            user = User(
                full_name=item["name"],
                email=item["email"].lower(),
                phone=item.get("phone", ""),
                hashed_password=hash_password(item.get("password") or settings.seed_admin_password),
                role=item["role"],
                avatar=item.get("avatar", ""),
                city=item.get("city", "Casablanca"),
                preferred_city=item.get("preferredCity", item.get("city", "Casablanca")),
                job_title=item.get("jobTitle", ""),
                is_active=item.get("status", "active") == "active",
                is_verified=bool(item.get("verified")),
                created_at=datetime(member_since, 1, 1, tzinfo=UTC),
            )
            db.add(user)
            db.flush()
            summary["users"] += 1
        user_ids[item["id"]] = user.id

    # Taxonomies ------------------------------------------------------------
    category_ids: dict[str, uuid.UUID] = {}
    for item in data["categories"]:
        category = db.scalar(select(Category).where(Category.slug == item["id"]))
        if not category:
            category = Category(
                name=item["label"],
                slug=item["id"],
                plural=item.get("plural", ""),
                icon=item.get("icon", "home"),
                description=item.get("description", ""),
            )
            db.add(category)
            db.flush()
            summary["categories"] += 1
        category_ids[item["id"]] = category.id

    city_ids: dict[str, uuid.UUID] = {}
    for item in data["cities"]:
        city = db.scalar(select(City).where(City.slug == item["id"]))
        if not city:
            city = City(
                name=item["name"],
                slug=item["id"],
                region=item.get("region", "Maroc"),
                image=item.get("image", ""),
                districts=item.get("districts", []),
            )
            db.add(city)
            db.flush()
            summary["cities"] += 1
        city_ids[item["id"]] = city.id

    # Properties ------------------------------------------------------------
    property_ids: dict[str, uuid.UUID] = {}
    for item in data["properties"]:
        property = db.scalar(select(Property).where(Property.reference == item["reference"]))
        if property:
            property_ids[item["id"]] = property.id
            continue
        amenities = item.get("amenities", [])
        property = Property(
            reference=item["reference"],
            owner_id=user_ids[item["ownerId"]],
            category_id=category_ids[item["category"]],
            city_id=city_ids[item["cityId"]],
            title=item["title"],
            description=item.get("description", ""),
            transaction_type=item.get("transaction", "sale"),
            property_type=item.get("category", "appartement"),
            price=item.get("price", 0),
            surface_area=item.get("surface", 0),
            bedrooms=item.get("bedrooms", 0),
            bathrooms=item.get("bathrooms", 0),
            floor=item.get("floorNumber") or 0,
            total_floors=item.get("totalFloors") or 0,
            floor_label=item.get("floor") or "",
            furnished=bool(item.get("furnished")),
            parking="parking" in amenities,
            elevator="ascenseur" in amenities,
            terrace="terrasse" in amenities,
            garden="jardin" in amenities,
            swimming_pool="piscine" in amenities,
            amenities=amenities,
            address=item.get("address", ""),
            district=item.get("district", ""),
            condition=item.get("condition", "Bon état"),
            year_built=item.get("yearBuilt"),
            title_deed=bool(item.get("titleDeed")),
            contact_name=item.get("contactName", ""),
            contact_phone=item.get("contactPhone", ""),
            contact_email=item.get("contactEmail", ""),
            status=item.get("status", "published"),
            rejection_reason=item.get("rejectionReason"),
            admin_note=item.get("adminMessage"),
            featured=bool(item.get("featured")),
            verified=bool(item.get("verified", True)),
            views=item.get("views", 0),
            created_at=_dt(item.get("createdAt")) or datetime.now(UTC),
            submitted_at=_dt(item.get("submittedAt")),
            published_at=_dt(item.get("publishedAt")),
        )
        db.add(property)
        db.flush()
        for index, image in enumerate(item.get("images", [])):
            db.add(
                PropertyImage(
                    property_id=property.id,
                    image_path=image,
                    is_cover=index == 0,
                    sort_order=index,
                )
            )
        property_ids[item["id"]] = property.id
        summary["properties"] += 1

    # Inquiries -------------------------------------------------------------
    for item in data["inquiries"]:
        exists = db.scalar(
            select(Inquiry.id).where(
                Inquiry.client_id == user_ids[item["clientId"]],
                Inquiry.property_id == property_ids[item["propertyId"]],
                Inquiry.message == item["message"],
            )
        )
        if exists:
            continue
        db.add(
            Inquiry(
                client_id=user_ids[item["clientId"]],
                owner_id=user_ids[item["ownerId"]],
                property_id=property_ids[item["propertyId"]],
                subject="Demande d’information",
                message=item["message"],
                status=item.get("status", "sent"),
                reply=item.get("reply"),
                replied_at=_dt(item.get("repliedAt")),
                created_at=_dt(item.get("createdAt")) or datetime.now(UTC),
            )
        )
        summary["inquiries"] += 1

    # Visits ----------------------------------------------------------------
    for item in data["visits"]:
        exists = db.scalar(
            select(Visit.id).where(
                Visit.client_id == user_ids[item["clientId"]],
                Visit.property_id == property_ids[item["propertyId"]],
                Visit.requested_date == _date(item["date"]),
                Visit.requested_time == item["time"],
            )
        )
        if exists:
            continue
        db.add(
            Visit(
                client_id=user_ids[item["clientId"]],
                owner_id=user_ids[item["ownerId"]],
                property_id=property_ids[item["propertyId"]],
                requested_date=_date(item["date"]),
                requested_time=item["time"],
                message=item.get("note", ""),
                status=item.get("status", "pending"),
                created_at=_dt(item.get("createdAt")) or datetime.now(UTC),
            )
        )
        summary["visits"] += 1

    # Favorites -------------------------------------------------------------
    for mock_user, mock_properties in data["favorites"].items():
        for mock_property in mock_properties:
            user_id = user_ids[mock_user]
            property_id = property_ids[mock_property]
            exists = db.scalar(
                select(Favorite.id).where(Favorite.user_id == user_id, Favorite.property_id == property_id)
            )
            if not exists:
                db.add(Favorite(user_id=user_id, property_id=property_id))
                summary["favorites"] += 1

    # Recent views ----------------------------------------------------------
    now = datetime.now(UTC)
    for mock_user, mock_properties in data["recentViews"].items():
        for index, mock_property in enumerate(mock_properties):
            user_id = user_ids[mock_user]
            property_id = property_ids[mock_property]
            existing = db.scalar(
                select(RecentView).where(RecentView.user_id == user_id, RecentView.property_id == property_id)
            )
            if existing:
                existing.viewed_at = now - timedelta(hours=index + 1)
            else:
                db.add(
                    RecentView(
                        user_id=user_id,
                        property_id=property_id,
                        viewed_at=now - timedelta(hours=index + 1),
                    )
                )
                summary["recent_views"] += 1

    # Reports ---------------------------------------------------------------
    for item in data["reports"]:
        exists = db.scalar(
            select(Report.id).where(
                Report.reporter_id == user_ids[item["reporterId"]],
                Report.property_id == property_ids[item["propertyId"]],
                Report.reason == item["reason"],
            )
        )
        if exists:
            continue
        db.add(
            Report(
                property_id=property_ids[item["propertyId"]],
                reporter_id=user_ids[item["reporterId"]],
                reporter_name=item.get("reporterName", ""),
                reason=item["reason"],
                details=item.get("details", ""),
                status=item.get("status", "open"),
                created_at=_dt(item.get("createdAt")) or now,
                resolved_at=_dt(item.get("resolvedAt")),
            )
        )
        summary["reports"] += 1

    # Settings --------------------------------------------------------------
    for key, value in data["settings"].items():
        snake_key = "".join(f"_{char.lower()}" if char.isupper() else char for char in key)
        row = db.get(PlatformSetting, snake_key)
        if not row:
            db.add(PlatformSetting(key=snake_key, value=value))
            summary["settings"] += 1

    db.commit()
    return summary


def main() -> None:
    with SessionLocal() as db:
        summary = seed_database(db)
    print("Seed terminé :", summary)


if __name__ == "__main__":
    main()
