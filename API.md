# API — MAROC IMMO

Base URL: `http://localhost:8000/api/v1`
Interactive documentation: `/docs` (Swagger UI), `/redoc`.

All request/response bodies are JSON unless noted. Authenticated endpoints expect:

```http
Authorization: Bearer <access_token>
```

Errors use FastAPI's shape: `{ "detail": "message" }` (or a validation array for 422).

## Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | – | Create a client or owner account, returns tokens + user |
| POST | `/auth/login` | – | Email/password login |
| POST | `/auth/refresh` | refresh token | Rotate refresh token, issue a new access token |
| POST | `/auth/logout` | bearer | Revoke refresh token (body/cookie), clear cookie |
| GET | `/auth/me` | bearer | Current user profile |
| PUT | `/auth/me` | bearer | Update name, email, phone, city, preferences, bio |
| POST | `/auth/change-password` | bearer | Verify current password and set a new one |
| POST | `/auth/forgot-password` | – | Generic 202 response (email delivery is out of scope) |

**Register body**

```json
{
  "name": "Salma Bennani",
  "email": "salma@example.ma",
  "password": "secret123",
  "phone": "+212 6 00 00 00 00",
  "city": "Casablanca",
  "role": "client"
}
```

**Login response**

```json
{
  "accessToken": "…",
  "refreshToken": "…",
  "tokenType": "bearer",
  "expiresIn": 1800,
  "user": { "id": "…", "name": "…", "email": "…", "role": "client", "...": "..." }
}
```

Refresh accepts `{ "refreshToken": "…" }` or the `marocimmo_refresh` HttpOnly cookie.

## Properties — public

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/properties` | – | Published listings only |
| GET | `/properties/{id}` | optional | Detail; non-published only for owner/admin |
| POST | `/properties/{id}/view` | bearer | Increment view counter and recent views |

**Query parameters for `GET /properties`**

`transaction` (`sale`/`rent`, aliases `achat`/`location`), `city` (slug or name), `district`, `category` (slug),
`minPrice`/`min_price`, `maxPrice`/`max_price`, `bedrooms`, `bathrooms`,
`minSurface`/`min_surface`, `maxSurface`/`max_surface`, `furnished`, `parking`, `amenities` (comma-separated),
`q`, `sort` (`recent`, `price-asc`, `price-desc`, `surface-desc`), `page`, `perPage`/`per_page` (max 100), `featured`.

Response:

```json
{
  "items": [ { "id": "…", "reference": "REF-CAS-1042", "ownerId": "…", "cityId": "casablanca", "city": "Casablanca", "category": "appartement", "transaction": "sale", "price": 2450000, "surface": 145, "images": ["/images/…"] } ],
  "total": 12,
  "page": 1,
  "perPage": 9,
  "totalPages": 2
}
```

## Properties — owner

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/properties` | owner | Create a draft |
| PUT | `/properties/{id}` | owner (own) | Update; published edits return to `pending` |
| DELETE | `/properties/{id}` | owner (own) | Delete draft/rejected/changes-requested |
| POST | `/properties/{id}/submit` | owner (own) | `draft`/`rejected`/`changes_requested` → `pending` |
| POST | `/properties/{id}/resubmit` | owner (own) | Alias of submit |
| PATCH | `/properties/{id}/status` | owner/admin | Owner: `sold`/`rented`; admin: any valid state |
| GET | `/owner/properties` | owner | Own listings (`status` filter) |
| GET | `/owner/properties/pending` | owner | Own pending |
| GET | `/owner/properties/published` | owner | Own published |
| GET | `/owner/properties/rejected` | owner | Own rejected/changes requested |

Create/update body accepts the property fields plus `images: ["/uploads/…"]` and `amenities: ["parking"]`.
Category is sent as `category` (slug); city as `cityId` (slug) or `city` (name).

## Images

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/uploads` | owner/admin | Upload 1–10 images (`files` multipart), returns URLs |
| POST | `/properties/{id}/images` | owner (own)/admin | Upload and attach images |
| DELETE | `/properties/{id}/images/{imageId}` | owner (own)/admin | Remove an image |
| PUT | `/properties/{id}/images/{imageId}/cover` | owner (own)/admin | Set cover image |

Allowed: JPG/JPEG/PNG/WebP, max 5 MB per file, max 10 per listing. Filenames are server-generated UUIDs.

```bash
curl -X POST http://localhost:8000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@photo1.jpg" -F "files=@photo2.png"
```

## Admin moderation

| Method | Path | Description |
|---|---|---|
| GET | `/admin/properties/pending` | Moderation queue |
| GET | `/admin/properties/{id}/review` | Full dossier (any status) |
| POST | `/admin/properties/{id}/approve` | Publish (`{ "note": "…" }`) |
| POST | `/admin/properties/{id}/reject` | Reject (`{ "reason": "required" }`) |
| POST | `/admin/properties/{id}/request-changes` | Request changes (`{ "message": "required" }`) |
| GET | `/admin/properties` | All listings with `status`, `city`, `category`, `q`, pagination |

Owner cannot approve/reject; only admins. Rejection and change requests store the reason on the property and keep the listing private.

## Favorites

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/favorites` | client | `{ "ids": [...], "items": [Property] }` |
| POST | `/favorites/{propertyId}` | client | Add (idempotent) → `{ "favorited": true, "ids": [...] }` |
| DELETE | `/favorites/{propertyId}` | client | Remove → `{ "favorited": false, "ids": [...] }` |

Only published properties can be favorited.

## Inquiries

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/inquiries` | client | Contact an owner about a published property |
| GET | `/inquiries` | bearer | Role-scoped: client sent, owner received, admin all |
| GET | `/inquiries/{id}` | bearer | Participant/admin only |
| PUT | `/inquiries/{id}/status` | owner/admin | `sent` → `viewed` → `replied` → `closed` |
| POST | `/inquiries/{id}/reply` | owner/admin | Store reply, set `replied` |

Create body:

```json
{ "propertyId": "…", "message": "Bonjour, ce bien est-il disponible ?", "subject": "Disponibilité" }
```

Responses include `clientName`, `clientEmail`, `clientPhone`, `ownerName`, `propertyTitle`, `propertyReference`.

## Visits

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/visits` | client | Request a visit on a published property |
| GET | `/visits` | bearer | Role-scoped |
| GET | `/visits/{id}` | bearer | Participant/admin only |
| PUT | `/visits/{id}/status` | client/owner/admin | Transitions below |

Create body accepts both frontend and canonical names:

```json
{ "propertyId": "…", "date": "2026-12-15", "time": "11:00", "note": "Avec mon conjoint" }
```

Status transitions:

- owner: `pending` → `confirmed` | `declined` (`rejected` accepted)
- owner: `confirmed` → `completed`
- client: `pending`/`confirmed` → `cancelled`
- admin: any valid status

Dates in the past are rejected at creation.

## Users & administration

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/users/directory` | bearer | Minimal users related to the caller (owner/client names, avatars, contacts) |
| GET | `/admin/users` | admin | `role`, `status`, `q`, pagination |
| GET | `/admin/users/{id}` | admin | Detail |
| PUT | `/admin/users/{id}` | admin | Update profile fields |
| PATCH | `/admin/users/{id}/status` | admin | `{ "status": "active" \| "suspended" }` |
| PATCH | `/admin/users/{id}/role` | admin | `{ "role": "client" \| "owner" \| "admin" }` |
| DELETE | `/admin/users/{id}` | admin | Delete if no owned listings; last admin protected |
| GET | `/admin/owners` | admin | Owners + listing counts |
| GET | `/admin/clients` | admin | Clients + inquiry/visit/favorite counts |

## Categories & cities

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/categories` | – | Active categories + published count |
| POST | `/admin/categories` | admin | Create (`label`/`name`, `plural`, `description`, `icon`) |
| PUT | `/admin/categories/{id}` | admin | Update (UUID or slug) |
| DELETE | `/admin/categories/{id}` | admin | 409 if referenced |
| GET | `/cities` | – | Active cities + published count |
| POST | `/admin/cities` | admin | Create (`name`, `region`, `districts`, `image`) |
| PUT | `/admin/cities/{id}` | admin | Update (UUID or slug) |
| DELETE | `/admin/cities/{id}` | admin | 409 if referenced |

## Reports

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/reports` | bearer | Report a published listing |
| GET | `/admin/reports` | admin | List reports with embedded property summary |
| PUT | `/admin/reports/{id}/status` | admin | `open` → `resolved`/`dismissed` |

## Settings

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/settings` | – | Public platform settings |
| PUT | `/admin/settings` | admin | Update settings |

## Dashboards

| Method | Path | Auth | Returns |
|---|---|---|---|
| GET | `/dashboard/client` | client | favorite count, active inquiries, replies, upcoming visits, recent views |
| GET | `/dashboard/owner` | owner | listing counts by status, inquiries, pending visits, views, recent listings/inquiries |
| GET | `/dashboard/admin` | admin | user/owner/client counts, listing counts by status, inquiries, city distribution, transaction split, recent submissions |

All values are computed with SQL aggregates, never hardcoded.

## Status codes

| Code | Meaning |
|---|---|
| 200/201 | Success |
| 400 | Invalid transition / business rule |
| 401 | Missing, invalid or expired token |
| 403 | Wrong role or not the resource owner |
| 404 | Resource not found (or not visible) |
| 409 | Conflict (duplicate email/favorite, referenced category/city, protected admin) |
| 413/415/422 | Upload too large, unsupported media, validation error |
