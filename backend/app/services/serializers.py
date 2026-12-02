from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import Any

from app.models.category import Category
from app.models.city import City
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.report import Report
from app.models.user import User
from app.models.visit import Visit


def _iso(value: datetime | date | None) -> Any:
    if value is None:
        return None
    return value


def _number(value: Decimal | None) -> float | None:
    if value is None:
        return None
    return float(value)


def user_out(user: User) -> dict[str, Any]:
    return {
        "id": user.id,
        "name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "avatar": user.avatar,
        "verified": user.is_verified,
        "member_since": str(user.created_at.year) if user.created_at else "",
        "status": "active" if user.is_active else "suspended",
        "job_title": user.job_title,
        "city": user.city,
        "preferred_city": user.preferred_city,
        "bio": user.bio,
        "created_at": user.created_at,
    }


def property_images(property: Property) -> list[str]:
    images = list(property.images or [])
    images.sort(key=lambda image: (0 if image.is_cover else 1, image.sort_order, str(image.created_at)))
    return [image.image_path for image in images]


def property_out(property: Property) -> dict[str, Any]:
    return {
        "id": property.id,
        "reference": property.reference,
        "owner_id": property.owner_id,
        "title": property.title,
        "description": property.description,
        "transaction": property.transaction_type,
        "category": property.category.slug if property.category else property.property_type,
        "category_label": property.category.name if property.category else property.property_type,
        "property_type": property.property_type,
        "city_id": property.city.slug if property.city else "",
        "city": property.city.name if property.city else "",
        "district": property.district,
        "address": property.address,
        "price": _number(property.price) or 0,
        "surface": _number(property.surface_area) or 0,
        "bedrooms": property.bedrooms,
        "bathrooms": property.bathrooms,
        "floor": property.floor_label,
        "floor_number": property.floor,
        "total_floors": property.total_floors,
        "year_built": property.year_built,
        "condition": property.condition,
        "furnished": property.furnished,
        "parking": property.parking,
        "elevator": property.elevator,
        "terrace": property.terrace,
        "garden": property.garden,
        "swimming_pool": property.swimming_pool,
        "amenities": list(property.amenities or []),
        "images": property_images(property),
        "status": property.status,
        "rejection_reason": property.rejection_reason,
        "admin_message": property.admin_note,
        "featured": property.featured,
        "verified": property.verified,
        "views": property.views,
        "latitude": _number(property.latitude),
        "longitude": _number(property.longitude),
        "contact_name": property.contact_name,
        "contact_phone": property.contact_phone,
        "contact_email": property.contact_email,
        "created_at": property.created_at,
        "updated_at": property.updated_at,
        "submitted_at": property.submitted_at,
        "published_at": property.published_at,
        "owner_name": property.owner.full_name if property.owner else "",
    }


def property_summary(property: Property) -> dict[str, Any]:
    return {
        "id": property.id,
        "title": property.title,
        "reference": property.reference,
        "price": _number(property.price) or 0,
        "city": property.city.name if property.city else "",
        "transaction": property.transaction_type,
        "images": property_images(property),
        "status": property.status,
    }


def inquiry_out(inquiry: Inquiry) -> dict[str, Any]:
    return {
        "id": inquiry.id,
        "property_id": inquiry.property_id,
        "owner_id": inquiry.owner_id,
        "client_id": inquiry.client_id,
        "client_name": inquiry.client.full_name if inquiry.client else "",
        "client_email": inquiry.client.email if inquiry.client else "",
        "client_phone": inquiry.client.phone if inquiry.client else "",
        "owner_name": inquiry.owner.full_name if inquiry.owner else "",
        "property_title": inquiry.property.title if inquiry.property else "",
        "property_reference": inquiry.property.reference if inquiry.property else "",
        "subject": inquiry.subject,
        "message": inquiry.message,
        "status": inquiry.status,
        "reply": inquiry.reply,
        "replied_at": inquiry.replied_at,
        "created_at": inquiry.created_at,
        "updated_at": inquiry.updated_at,
    }


def visit_out(visit: Visit) -> dict[str, Any]:
    return {
        "id": visit.id,
        "property_id": visit.property_id,
        "owner_id": visit.owner_id,
        "client_id": visit.client_id,
        "client_name": visit.client.full_name if visit.client else "",
        "client_phone": visit.client.phone if visit.client else "",
        "owner_name": visit.owner.full_name if visit.owner else "",
        "property_title": visit.property.title if visit.property else "",
        "property_reference": visit.property.reference if visit.property else "",
        "date": visit.requested_date,
        "time": visit.requested_time,
        "note": visit.message,
        "status": visit.status,
        "created_at": visit.created_at,
        "updated_at": visit.updated_at,
    }


def report_out(report: Report) -> dict[str, Any]:
    return {
        "id": report.id,
        "property_id": report.property_id,
        "reporter_id": report.reporter_id,
        "reporter_name": report.reporter_name,
        "reason": report.reason,
        "details": report.details,
        "status": report.status,
        "created_at": report.created_at,
        "resolved_at": report.resolved_at,
        "property": property_out(report.property) if report.property else None,
    }


def category_out(category: Category, count: int = 0) -> dict[str, Any]:
    return {
        "id": category.slug,
        "uuid": str(category.id),
        "label": category.name,
        "name": category.name,
        "plural": category.plural,
        "icon": category.icon,
        "description": category.description,
        "count": count,
    }


def city_out(city: City, count: int = 0) -> dict[str, Any]:
    return {
        "id": city.slug,
        "uuid": str(city.id),
        "name": city.name,
        "region": city.region,
        "image": city.image,
        "listings": count,
        "districts": list(city.districts or []),
        "count": count,
    }
