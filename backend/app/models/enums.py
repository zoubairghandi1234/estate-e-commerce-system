USER_ROLES = ("admin", "owner", "client")
USER_STATUSES = ("active", "suspended")

PROPERTY_STATUSES = (
    "draft",
    "pending",
    "approved",
    "published",
    "rejected",
    "changes_requested",
    "sold",
    "rented",
    "archived",
    "suspended",
)
PUBLIC_PROPERTY_STATUSES = ("published",)
TRANSACTION_TYPES = ("sale", "rent")

INQUIRY_STATUSES = ("sent", "viewed", "replied", "closed")
VISIT_STATUSES = ("pending", "confirmed", "declined", "cancelled", "completed")
REPORT_STATUSES = ("open", "resolved", "dismissed")

ALLOWED_IMAGE_EXTENSIONS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}
ALLOWED_IMAGE_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
