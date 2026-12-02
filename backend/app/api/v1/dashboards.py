from __future__ import annotations

from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_admin, require_client, require_owner
from app.db.session import get_db
from app.models.city import City
from app.models.favorite import Favorite
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.recent_view import RecentView
from app.models.report import Report
from app.models.user import User
from app.models.visit import Visit
from app.schemas.user import UserOut
from app.services import user_service
from app.services.serializers import property_out, property_summary, user_out, visit_out

router = APIRouter(tags=["dashboards"])


@router.get("/users/directory", response_model=list[UserOut])
def directory(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [user_out(item) for item in user_service.directory(db, user)]


@router.get("/dashboard/client", response_model=dict)
def client_dashboard(user: User = Depends(require_client), db: Session = Depends(get_db)):
    favorites = db.scalar(select(func.count()).select_from(Favorite).where(Favorite.user_id == user.id)) or 0
    active_inquiries = (
        db.scalar(
            select(func.count()).select_from(Inquiry).where(Inquiry.client_id == user.id, Inquiry.status != "closed")
        )
        or 0
    )
    replies = (
        db.scalar(
            select(func.count()).select_from(Inquiry).where(Inquiry.client_id == user.id, Inquiry.status == "replied")
        )
        or 0
    )
    visits = db.scalars(
        select(Visit)
        .where(Visit.client_id == user.id, Visit.status.in_(["pending", "confirmed"]))
        .order_by(Visit.requested_date, Visit.requested_time)
        .limit(3)
    ).all()
    upcoming = [visit_out(item) for item in visits]
    recent = [
        str(item)
        for item in db.scalars(
            select(RecentView.property_id)
            .where(RecentView.user_id == user.id)
            .order_by(RecentView.viewed_at.desc())
            .limit(8)
        ).all()
    ]
    return {
        "favoritesCount": favorites,
        "activeInquiries": active_inquiries,
        "replies": replies,
        "visitsCount": len(upcoming),
        "upcomingVisits": upcoming,
        "recentIds": recent,
    }


@router.get("/dashboard/owner", response_model=dict)
def owner_dashboard(user: User = Depends(require_owner), db: Session = Depends(get_db)):
    properties = db.scalars(select(Property).where(Property.owner_id == user.id)).all()
    inquiries = db.scalar(select(func.count()).select_from(Inquiry).where(Inquiry.owner_id == user.id)) or 0
    new_inquiries = (
        db.scalar(
            select(func.count()).select_from(Inquiry).where(Inquiry.owner_id == user.id, Inquiry.status == "sent")
        )
        or 0
    )
    visits = db.scalar(select(func.count()).select_from(Visit).where(Visit.owner_id == user.id)) or 0
    pending_visits = (
        db.scalar(select(func.count()).select_from(Visit).where(Visit.owner_id == user.id, Visit.status == "pending"))
        or 0
    )
    total_views = sum(property.views or 0 for property in properties)
    week_start = datetime.now(UTC).date() - timedelta(days=6)
    daily = dict(
        db.execute(
            select(func.date(RecentView.viewed_at), func.count())
            .join(Property, Property.id == RecentView.property_id)
            .where(Property.owner_id == user.id, func.date(RecentView.viewed_at) >= week_start)
            .group_by(func.date(RecentView.viewed_at))
        ).all()
    )
    day_names = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
    weekly = []
    for offset in range(7):
        day = week_start + timedelta(days=offset)
        weekly.append({"day": day_names[day.weekday()], "views": int(daily.get(day, 0))})
    counts = {
        status: 0 for status in ("draft", "pending", "published", "rejected", "changes_requested", "sold", "rented")
    }
    for property in properties:
        counts[property.status] = counts.get(property.status, 0) + 1
    recent_properties = sorted(properties, key=lambda item: item.created_at, reverse=True)[:4]
    return {
        "total": len(properties),
        **counts,
        "inquiries": inquiries,
        "newInquiries": new_inquiries,
        "visits": visits,
        "pendingVisits": pending_visits,
        "views": total_views,
        "weeklyViews": weekly,
        "recentProperties": [property_summary(item) for item in recent_properties],
    }


@router.get("/dashboard/admin", response_model=dict)
def admin_dashboard(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    users = db.scalar(select(func.count()).select_from(User)) or 0
    owners = db.scalar(select(func.count()).select_from(User).where(User.role == "owner")) or 0
    clients = db.scalar(select(func.count()).select_from(User).where(User.role == "client")) or 0
    properties = db.scalar(select(func.count()).select_from(Property)) or 0
    published = db.scalar(select(func.count()).select_from(Property).where(Property.status == "published")) or 0
    pending = db.scalar(select(func.count()).select_from(Property).where(Property.status == "pending")) or 0
    rejected = db.scalar(select(func.count()).select_from(Property).where(Property.status == "rejected")) or 0
    inquiries = db.scalar(select(func.count()).select_from(Inquiry)) or 0
    visits = db.scalar(select(func.count()).select_from(Visit)) or 0
    reports = db.scalar(select(func.count()).select_from(Report).where(Report.status == "open")) or 0

    city_rows = db.execute(
        select(City.name, func.count())
        .join(Property, Property.city_id == City.id)
        .where(Property.status == "published")
        .group_by(City.name)
        .order_by(func.count().desc())
    ).all()
    total_published = max(1, published)
    city_distribution = [
        {"name": name, "count": count, "percent": round(count * 100 / total_published)} for name, count in city_rows
    ]
    transaction_split = [
        {
            "name": "Achat",
            "value": db.scalar(
                select(func.count())
                .select_from(Property)
                .where(Property.status == "published", Property.transaction_type == "sale")
            )
            or 0,
        },
        {
            "name": "Location",
            "value": db.scalar(
                select(func.count())
                .select_from(Property)
                .where(Property.status == "published", Property.transaction_type == "rent")
            )
            or 0,
        },
    ]
    latest = db.scalars(
        select(Property)
        .where(Property.status.in_(["pending", "rejected", "changes_requested"]))
        .order_by(Property.submitted_at.desc().nulls_last())
        .limit(4)
    ).all()
    return {
        "users": users,
        "owners": owners,
        "clients": clients,
        "properties": properties,
        "published": published,
        "pending": pending,
        "rejected": rejected,
        "inquiries": inquiries,
        "visits": visits,
        "reports": reports,
        "cityDistribution": city_distribution,
        "transactionSplit": transaction_split,
        "latestSubmissions": [property_out(item) for item in latest],
    }
