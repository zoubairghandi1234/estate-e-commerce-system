# TASKS — MAROC IMMO Full-Stack

Implementation plan and live status. Phases are ordered; each is verified before the next.

## Phase 0 — Analysis (done)

- [x] Inspect frontend structure, routes, layouts, pages and components.
- [x] Read README, `package.json`, services, contexts, mock data and Stitch designs.
- [x] Identify data contracts used by the UI (properties, users, inquiries, visits, categories, cities, favorites, reports, settings).
- [x] Identify frontend gaps: real auth bootstrap, token refresh, file uploads, settings persistence, API error display.
- [x] Verify environment: Python 3.14, uv, Node 26, PostgreSQL 18 (local), Docker.

## Phase 1 — Documentation & Scaffolding

- [x] `ARCHITECTURE.md`
- [x] `DATABASE.md`
- [x] `API.md`
- [x] `TASKS.md`
- [x] Backend package, `pyproject.toml`, settings, env examples.
- [x] Docker Compose + backend Dockerfile.

## Phase 2 — Database Layer

- [x] SQLAlchemy 2.0 models (users, properties, images, categories, cities, favorites, inquiries, visits, reports, recent views, refresh tokens, settings).
- [x] Relationships, indexes, unique constraints, cascades.
- [x] Session management and base metadata.
- [x] Alembic configuration + initial migration.
- [x] Apply migration to `maroc_immo`.
- [x] Idempotent seed from the frontend demo dataset (23 properties covering draft, pending, published, rejected, changes_requested, sold, rented and suspended).
- [x] Demo accounts (`admin@`, `client@`, `owner@`) with Argon2 hashes.

## Phase 3 — Authentication & Authorization

- [x] Argon2 password hashing.
- [x] JWT access + refresh tokens, refresh rotation and revocation.
- [x] HttpOnly refresh cookie + bearer access token.
- [x] `get_current_user`, `get_current_active_user`, `require_admin`, `require_owner`, `require_client`.
- [x] Register, login, logout, me, refresh, profile update, password change.
- [x] Account suspension checks; last-admin protection.

## Phase 4 — Domain APIs

- [x] Properties CRUD, owner scoping, references, image sync.
- [x] Public search/filter/sort/pagination (published only).
- [x] Submit / resubmit; owner status transitions (sold/rented).
- [x] Admin moderation: queue, review, approve, reject, request changes.
- [x] Published-edit re-moderation rule.
- [x] Image upload (multipart, MIME/size/count validation, unique names, cover selection, deletion).
- [x] Favorites (list/add/remove/dedupe/visibility).
- [x] Inquiries (create, role-scoped list, reply, status).
- [x] Visits (create, role-scoped list, confirm/decline/complete/cancel).
- [x] Categories & cities CRUD with reference protection.
- [x] Admin users management (search/filter/update/suspend/role/delete).
- [x] Reports management.
- [x] Platform settings.
- [x] Client / owner / admin dashboard endpoints (SQL aggregates).

## Phase 5 — Backend Tests

- [x] Test infrastructure on a dedicated database (`maroc_immo_test`).
- [x] Auth tests (register, login, invalid, protected, expired, roles).
- [x] Property tests (CRUD, ownership, search, filters, pagination, uploads, pending hidden).
- [x] Approval workflow tests (all transitions + forbidden actions + edit bypass).
- [x] Favorites, inquiries, visits permission tests.
- [x] Admin, categories, cities, dashboard tests.
- [x] Full suite green; Ruff clean.

## Phase 6 — Frontend Integration (no redesign)

- [x] Axios client with bearer + refresh retry and readable errors.
- [x] `authService` / `AuthContext`: async bootstrap, persistent session, refresh/logout.
- [x] `DataContext`: role-scoped loading from real endpoints; optimistic state updates preserved.
- [x] Property search/details/favorites/inquiries/visits connected.
- [x] Owner wizard create/edit/submit + real image upload.
- [x] Admin moderation, users, categories, cities, reports, settings connected.
- [x] Dashboard pages fed by real data.
- [x] Loading/empty/error states preserved; outdated demo copy removed.
- [x] Vite proxy for `/api` and `/uploads`; `.env.example`.

## Phase 7 — End-to-End Verification

- [x] Start PostgreSQL, run migrations, seed.
- [x] Start backend (`:8000`) and frontend (`:5173`).
- [x] OpenAPI `/docs` and `/redoc` respond.
- [x] Playwright workflows: client, owner (incl. 8-step wizard + upload), admin (approve/reject/request changes).
- [x] Role guards, public pending hiding, favorites, visits, inquiries, dashboard stats.
- [x] Responsive checks at 390 / 768 / 1024 / 1440.
- [x] Frontend production build.

## Phase 8 — Final Deliverables

- [x] Updated root `README.md` and `frontend/README.md` with full-stack setup.
- [x] Seed/demo credentials documented.
- [x] Docs match implementation.
- [x] No mock data layer remains in the frontend.
