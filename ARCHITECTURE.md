# ARCHITECTURE — MAROC IMMO

## 1. Overview

MAROC IMMO is a full-stack real-estate marketplace with three roles (client, owner, admin) and a mandatory moderation workflow before any listing becomes public.

```text
┌──────────────────────────┐        HTTP / JSON        ┌──────────────────────────┐
│ React 18 + Vite + Tailwind│  ───────────────────────▶ │ FastAPI + Pydantic v2    │
│ Stitch UI (unchanged)     │  ◀─────────────────────── │ SQLAlchemy 2.0 (sync)    │
│ Axios + JWT access token  │        /uploads/*         │ Argon2 + JWT             │
└──────────────────────────┘                           └────────────┬─────────────┘
                                                                    │ psycopg 3
                                                                    ▼
                                                       ┌──────────────────────────┐
                                                       │ PostgreSQL 16+           │
                                                       │ Alembic migrations       │
                                                       └──────────────────────────┘
```

- **Frontend**: existing Stitch-based React application. No redesign, no page removal. The mock `localStorage` data layer is replaced by API-backed services while keeping the same service/context contracts.
- **Backend**: stateless FastAPI application. Synchronous SQLAlchemy keeps the code simple and predictable; the workload is I/O-light and FastAPI runs sync endpoints in a thread pool.
- **Database**: PostgreSQL, normalized schema, UUID primary keys, Alembic migrations, idempotent seed.
- **Media**: property photos are validated server-side and served from `/uploads` by FastAPI `StaticFiles`; seeded demo photos continue to live in the frontend `public/images` folder.

## 2. Backend layers

```text
backend/app/
├── core/          configuration, JWT/Argon2 security, error handling
├── db/            declarative base, engine/session, init helpers
├── models/        SQLAlchemy ORM models (one file per aggregate)
├── schemas/       Pydantic v2 request/response contracts
├── api/
│   ├── deps.py    DB session, current user, role guards
│   └── v1/        routers grouped by domain
├── services/      business rules (auth, properties, users, inquiries, images, dashboards)
├── main.py        app factory, CORS, static media, exception handlers
└── seed.py        idempotent development dataset
```

- Routers only validate/translate HTTP; business rules live in `services/`.
- All status transitions are enforced in services, never in the browser.
- Permissions are checked twice where useful: endpoint dependency (`require_*`) and ownership checks in the service.

## 3. Authentication

- Passwords hashed with **Argon2id** (`argon2-cffi`).
- **Access token**: JWT, 30 minutes, sent as `Authorization: Bearer <token>`.
- **Refresh token**: JWT with a random `jti`, 7 days. Its SHA-256 digest is stored in `refresh_tokens`. Refresh **rotates** the token: the old record is revoked and a new one is issued.
- The refresh token is also set as an **HttpOnly, SameSite=Lax** cookie (`marocimmo_refresh`); `Secure` is enabled outside development. Browser clients may use the cookie or the JSON token; the React client stores the access token and refresh token in `localStorage` and retries one request after a `401` by calling `/auth/refresh`.
- Logout revokes the presented refresh token (and optionally all user sessions).
- CORS is restricted to `FRONTEND_URL`. Cookie-authenticated endpoints are POST-only, SameSite=Lax and CORS-restricted, which mitigates CSRF for this stateless API. Bearer-token requests are not cookie-authenticated.
- Suspended users are rejected at login and on every authenticated request (`is_active`).
- The last active administrator cannot be suspended, demoted or deleted.

### Role matrix

| Action | Client | Owner | Admin |
|---|---|---|---|
| Search / view published listings | ✅ | ✅ | ✅ |
| Favorite a published listing | ✅ | – | – |
| Contact an owner / request a visit | ✅ | – | – |
| Create / edit own listing | – | ✅ | ✅ |
| Submit own listing for review | – | ✅ | – |
| Approve / reject / request changes | – | – | ✅ |
| Manage users, categories, cities | – | – | ✅ |
| View all listings / moderation queue | – | own only | ✅ |
| Dashboard | own | own | platform |

## 4. Property lifecycle

```text
draft ──submit──▶ pending ──approve──▶ published
  ▲                  │                    │
  │                  ├─reject──▶ rejected │
  │                  └─changes─▶ changes_requested
  │                                    │
  └──────────── edit ◀─────────────────┘
                     │
                  resubmit ──▶ pending
```

Additional terminal states: `sold`, `rented`, `archived` (admin). `published` listings edited by their owner automatically return to `pending` so no sensitive change bypasses moderation. Only admins can move a listing into `published`.

## 5. API surface

All endpoints are versioned under `/api/v1`. The full contract is in [`API.md`](./API.md); interactive docs at `/docs` and `/redoc`.

- **auth**: register, login, refresh, logout, me, profile, password.
- **properties**: public search/detail, owner CRUD, submit/resubmit/status, view tracking.
- **images**: authenticated multipart upload, attach/delete/cover.
- **favorites**, **inquiries**, **visits**: role-scoped.
- **admin**: moderation, all properties, users/owners/clients, categories, cities, reports, settings.
- **dashboards**: client, owner, admin SQL aggregates.

### Response compatibility

The React UI consumes camelCase DTOs. Backend schemas use Pydantic aliases so the public contract is camelCase (`ownerId`, `cityId`, `floorNumber`, `createdAt`, …). Category/city DTOs expose both the internal UUID (`uuid`) and the stable slug (`id`) because the existing UI uses slugs for routing/filtering. Property DTOs always contain `cityId` (slug), `city` (label), `category` (slug) and `images` (ordered URLs).

## 6. Frontend integration

- `src/services/api.js`: Axios instance, bearer injection, one-shot refresh on 401, readable error normalization.
- `src/services/*.js`: same function names as the former mock services; now HTTP calls.
- `src/context/AuthContext.jsx`: restores the session from `/auth/me`, exposes `initializing` so protected routes do not redirect while the token is being validated.
- `src/context/DataContext.jsx`: loads role-scoped data (admin: everything; owner: own listings + published catalogue; client/anonymous: published catalogue + own favorites/visits/inquiries) and keeps the existing optimistic update API used by every page.
- Vite proxies `/api` and `/uploads` to `http://localhost:8000`, so the browser stays same-origin in development (no cookie/CORS friction). `VITE_API_URL` can point directly at the backend when desired.

## 7. Non-functional decisions

- **Uploads**: Pillow verifies the actual image format; original filenames are discarded; names are UUID-based; extension is derived from the detected format; max 5 MB per file and 10 images per listing.
- **N+1**: property lists eager-load owner/category/city/images with `selectinload`; dashboard aggregates use `func.count`/`group_by`.
- **Dates**: stored as UTC `timestamptz`; API returns ISO-8601. Visit dates are `date` + `HH:MM` time.
- **Errors**: consistent `{ "detail": "..." }` payloads; 401/403/404/409/422 semantics.
- **Seed**: idempotent, keyed by email/slug/reference; credentials configurable via `SEED_ADMIN_PASSWORD` (default `demo1234`).
- **Tests**: pytest + HTTPX/TestClient against a dedicated PostgreSQL database; never touches development data.

## 8. Local topology

| Service | URL |
|---|---|
| Frontend (Vite) | http://localhost:5173 |
| Backend (uvicorn) | http://localhost:8000 |
| API | http://localhost:8000/api/v1 |
| OpenAPI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| PostgreSQL | `postgresql://postgres:postgres@localhost:5432/maroc_immo` |
