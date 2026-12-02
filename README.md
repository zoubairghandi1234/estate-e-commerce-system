# MAROC IMMO — Full-Stack Real Estate Marketplace

A production-shaped real estate marketplace for the Moroccan market. Clients search and contact owners, owners publish listings, and every submission passes through an admin moderation workflow before it becomes public.

The interface is the existing React + Stitch design system, now fully backed by a FastAPI + PostgreSQL API. No mock or `localStorage` data layer remains in the frontend.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, React Hook Form + Zod, Axios, Recharts |
| Backend | Python 3.12+, FastAPI, Pydantic v2, SQLAlchemy 2.0 (sync), Alembic |
| Database | PostgreSQL 16+ |
| Auth | JWT access + rotating refresh tokens, Argon2id password hashing |
| Media | Multipart image upload, Pillow validation, static `/uploads` serving |
| Tooling | uv, pytest, HTTPX TestClient, Ruff, Docker Compose |

## Quick start (local)

### 1. Database

```bash
createdb maroc_immo
createdb maroc_immo_test
```

Default connection: `postgresql+psycopg://postgres:postgres@localhost:5432/maroc_immo`.
Override it with `DATABASE_URL` in `backend/.env`.

### 2. Backend

```bash
cd backend
cp .env.example .env          # adjust DATABASE_URL / SECRET_KEY if needed
uv sync
uv run alembic upgrade head
uv run python -m app.seed
uv run uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000/api/v1
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health: http://localhost:8000/health

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5173
- Vite proxies `/api` and `/uploads` to `http://localhost:8000`, so no CORS setup is needed in development.
- To call the API directly, set `VITE_API_URL=http://localhost:8000/api/v1` in `frontend/.env`.

## Quick start (Docker Compose)

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- PostgreSQL is exposed on host port `5433` to avoid clashing with a local server on `5432`.
- Migrations and the idempotent seed run automatically when the backend container starts.

## Demo accounts

Password for all demo accounts: `demo1234`

| Role | Email |
|---|---|
| Admin | `admin@marocimmo.ma` |
| Client | `client@marocimmo.ma` |
| Owner | `owner@marocimmo.ma` |

Additional seeded owners (`karim.alaoui@email.ma`, `yasmine.benjelloun@email.ma`, …) and clients use the same password. The login page also offers one-click account prefill buttons.

The seed contains 23 properties covering **every** lifecycle status: `draft`, `pending`, `published`, `rejected`, `changes_requested`, `sold`, `rented` and `suspended`, plus inquiries, visits, favorites, recent views, reports and platform settings. It is safe to rerun and is keyed by email, slug and reference.

## Business rules enforced by the API

- A listing is public only when its status is `published`.
- Owners submit drafts, rejected listings or change requests for review; only admins can publish.
- Editing a published listing automatically returns it to `pending` for re-moderation.
- Rejections require a reason; change requests require an explanation.
- Owners cannot moderate their own listings and cannot edit another owner's listing.
- Favorites are unique per user/property and only published listings can be favorited.
- Categories and cities referenced by listings cannot be deleted.
- The last active administrator cannot be suspended, demoted or deleted; nobody can escalate their own role.
- Refresh tokens rotate on use; logout revokes the presented token; suspended accounts are rejected on login and on every authenticated request.
- Uploads are limited to JPG/PNG/WebP, 5 MB per file and 10 images per listing; filenames are server-generated UUIDs.

## Project structure

```text
immo/
├── API.md                    # Endpoint contract
├── ARCHITECTURE.md           # Architecture and design decisions
├── DATABASE.md               # Tables, relations, constraints
├── TASKS.md                  # Delivery checklist
├── docker-compose.yml
├── backend/
│   ├── app/
│   │   ├── api/v1/           # Routers by domain
│   │   ├── core/             # Config, security, exceptions
│   │   ├── db/               # Base, engine, sessions
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic contracts
│   │   ├── services/         # Business rules
│   │   ├── main.py           # FastAPI app, CORS, static files
│   │   └── seed.py           # Idempotent seed
│   ├── alembic/              # Migrations
│   ├── tests/                # pytest suites
│   ├── Dockerfile
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared UI, forms, cards, tables
│   │   ├── context/          # Auth, data, toasts
│   │   ├── layouts/          # Public / client / owner / admin shells
│   │   ├── pages/            # Public, auth and dashboard pages
│   │   ├── services/         # Axios-backed API clients
│   │   ├── routes/           # Route tree and role guards
│   │   └── utils/            # Constants, formatting
│   ├── public/images/        # Seeded demo photos and city visuals
│   └── vite.config.js
└── stitch/                   # Original Google Stitch designs
```

## Tests and quality checks

```bash
# Backend
cd backend
uv run ruff check .
uv run ruff format --check .
uv run pytest                  # uses maroc_immo_test

# Frontend
cd frontend
npm run build
```

The pytest suite covers authentication and token rotation, role guards, property CRUD and search, the full approval workflow, favorites, inquiries, visits, admin management, taxonomies, reports, settings and dashboard aggregates. Tests run against a separate database and never touch development data.

## Useful commands

```bash
# Apply migrations / reseed
cd backend
uv run alembic upgrade head
uv run python -m app.seed

# Reset the development database (destructive)
uv run alembic downgrade base && uv run alembic upgrade head && uv run python -m app.seed

# Validate the Compose file
docker compose config
```

## Documentation

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — layers, auth, lifecycle, integration decisions
- [`DATABASE.md`](./DATABASE.md) — schema, indexes, constraints, relations
- [`API.md`](./API.md) — endpoints, payloads, status codes
- [`TASKS.md`](./TASKS.md) — delivery checklist
- [`frontend/README.md`](./frontend/README.md) — frontend-specific notes
- [`IMAGE_CREDITS.md`](./IMAGE_CREDITS.md) — photography credits

## UI/UX

The interface follows the original Google Stitch designs in `stitch/`: layout, colors, typography, components, navigation and responsive behavior are preserved. Only the data layer and authentication were replaced by real API calls.
