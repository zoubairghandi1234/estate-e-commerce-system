# MAROC IMMO — Backend

FastAPI + PostgreSQL API for the MAROC IMMO marketplace. Handles JWT authentication, property lifecycle and moderation, image uploads, favorites, inquiries, visits, reports, settings and dashboard aggregates.

## Requirements

- Python 3.12+
- [uv](https://docs.astral.sh/uv/)
- PostgreSQL 16+ (local or Docker)

## Setup

```bash
cp .env.example .env
uv sync

# Create the databases once
createdb maroc_immo
createdb maroc_immo_test

uv run alembic upgrade head
uv run python -m app.seed
uv run uvicorn app.main:app --reload --port 8000
```

The API is served at `http://localhost:8000/api/v1`, with Swagger UI at `/docs` and ReDoc at `/redoc`.

## Environment

See `.env.example`. Key variables:

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgresql+psycopg://postgres:postgres@localhost:5432/maroc_immo` | Main database |
| `TEST_DATABASE_URL` | `…/maroc_immo_test` | Pytest database |
| `SECRET_KEY` | development secret | JWT signing key — change in production |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` | Access token lifetime |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | Refresh token lifetime |
| `FRONTEND_URL` | `http://localhost:5173` | CORS origin |
| `UPLOAD_DIR` | `uploads` | Local media directory served at `/uploads` |
| `MAX_UPLOAD_SIZE` | `5242880` | Max bytes per image |
| `MAX_IMAGES_PER_PROPERTY` | `10` | Max images per listing |
| `SEED_ADMIN_PASSWORD` | `demo1234` | Password for seeded accounts |

## Commands

```bash
uv run alembic upgrade head                    # apply migrations
uv run alembic revision --autogenerate -m "…"  # create a migration
uv run python -m app.seed                      # idempotent seed
uv run pytest                                  # backend test suite
uv run ruff check .                            # lint
uv run ruff format --check .                   # formatting
uv run uvicorn app.main:app --reload           # development server
```

## Seed

`app/seed_data.json` is generated from the original frontend demo dataset and contains 23 properties across every lifecycle status (`draft`, `pending`, `published`, `rejected`, `changes_requested`, `sold`, `rented`, `suspended`), plus 11 users with all roles, 8 cities, 6 categories, inquiries, visits, favorites, recent views, reports and settings.

Seeding is safe to rerun: users are matched by email, categories/cities by slug and properties by reference. Dependent rows are only inserted when missing.

## Tests

```bash
createdb maroc_immo_test
uv run pytest
```

`tests/conftest.py` points the app at `TEST_DATABASE_URL`, recreates the schema per test and seeds each test database. Tests never touch development data.

## Docker

The root `docker-compose.yml` starts PostgreSQL, the API (migrations + seed on startup) and the Vite frontend. The backend image is built from `backend/Dockerfile`.
