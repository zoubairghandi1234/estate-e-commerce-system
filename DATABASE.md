# DATABASE — MAROC IMMO

PostgreSQL 16+, UUID primary keys, SQLAlchemy 2.0 models, Alembic migrations.

## Conventions

- Primary keys: `UUID` (`gen_random_uuid()` at application level).
- Timestamps: `timestamptz`, UTC, `created_at` / `updated_at`.
- Prices: `NUMERIC(14,2)` (MAD). Surfaces: `NUMERIC(10,2)` (m²). Coordinates: `NUMERIC(10,7)`.
- Enumerations are stored as short strings and validated in the application layer; this keeps migrations lightweight while the API rejects invalid values.
- Foreign keys use `ON DELETE CASCADE` for dependent content (images, favorites, inquiries, visits, reports, recent views).
- Slugs are unique and immutable identifiers for cities/categories in URLs.

## Tables

### `users`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| full_name | varchar(120) | |
| email | varchar(255) unique | lowercased |
| phone | varchar(32) | |
| hashed_password | varchar(255) | Argon2id |
| role | varchar(16) | `admin` / `owner` / `client` |
| avatar | varchar(500) | path or URL |
| city | varchar(80) | |
| preferred_city | varchar(80) | client preference |
| job_title | varchar(80) | display label |
| bio | varchar(400) | |
| is_active | boolean | `false` = suspended |
| is_verified | boolean | badge |
| created_at / updated_at | timestamptz | |

Index: `email` unique, `role`, `is_active`.

### `categories`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| name | varchar(80) | e.g. `Appartement` |
| slug | varchar(80) unique | e.g. `appartement` |
| plural | varchar(80) | e.g. `Appartements` |
| icon | varchar(40) | frontend icon key |
| description | varchar(255) | |
| is_active | boolean | |

### `cities`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| name | varchar(80) | |
| slug | varchar(80) unique | e.g. `casablanca` |
| region | varchar(120) | |
| image | varchar(500) | |
| districts | jsonb | list of neighbourhoods |
| is_active | boolean | |

### `properties`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| reference | varchar(32) unique | `REF-<CITY>-<NNN>` |
| owner_id | uuid FK → users | `ON DELETE CASCADE` |
| category_id | uuid FK → categories | restrict delete |
| city_id | uuid FK → cities | restrict delete |
| title | varchar(160) | |
| description | text | |
| transaction_type | varchar(8) | `sale` / `rent` |
| property_type | varchar(40) | display type |
| price | numeric(14,2) | |
| surface_area | numeric(10,2) | |
| bedrooms | smallint | |
| bathrooms | smallint | |
| floor | smallint | numeric floor |
| total_floors | smallint | |
| floor_label | varchar(40) | e.g. `4e / 6 étages` |
| furnished | boolean | |
| parking | boolean | |
| elevator | boolean | |
| terrace | boolean | |
| garden | boolean | |
| swimming_pool | boolean | |
| amenities | jsonb | amenity slugs |
| address | varchar(255) | |
| district | varchar(120) | |
| latitude / longitude | numeric(10,7) | |
| condition | varchar(40) | |
| year_built | smallint | |
| title_deed | boolean | |
| contact_name / contact_phone / contact_email | varchar | snapshot of contact |
| status | varchar(32) | `draft`, `pending`, `approved`, `published`, `rejected`, `changes_requested`, `sold`, `rented`, `archived`, `suspended` |
| rejection_reason | text | |
| admin_note | text | |
| featured | boolean | |
| verified | boolean | |
| views | integer | |
| published_at | timestamptz | |
| created_at / updated_at | timestamptz | |

Indexes: `owner_id`, `status`, `city_id`, `category_id`, `transaction_type`, `price`, `created_at`, `(status, published_at)`, full-text-ish `lower(title)`.

### `property_images`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| property_id | uuid FK → properties | cascade |
| image_path | varchar(500) | `/images/...` or `/uploads/...` |
| is_cover | boolean | exactly one cover enforced in service |
| sort_order | smallint | |
| created_at | timestamptz | |

### `favorites`

| Column | Type |
|---|---|
| id | uuid PK |
| user_id | uuid FK → users (cascade) |
| property_id | uuid FK → properties (cascade) |
| created_at | timestamptz |

Unique constraint `(user_id, property_id)`.

### `inquiries`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| client_id | uuid FK → users | |
| owner_id | uuid FK → users | |
| property_id | uuid FK → properties | |
| subject | varchar(160) | |
| message | text | |
| status | varchar(16) | `sent`, `viewed`, `replied`, `closed` |
| reply | text | owner response |
| replied_at | timestamptz | |
| created_at / updated_at | timestamptz | |

Indexes: `client_id`, `owner_id`, `property_id`, `status`.

### `visits`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| client_id | uuid FK → users | |
| owner_id | uuid FK → users | |
| property_id | uuid FK → properties | |
| requested_date | date | |
| requested_time | varchar(5) | `HH:MM` |
| message | text | client note |
| status | varchar(16) | `pending`, `confirmed`, `declined`, `cancelled`, `completed` (`rejected` accepted as alias of `declined`) |
| created_at / updated_at | timestamptz | |

Indexes: `client_id`, `owner_id`, `property_id`, `(requested_date, requested_time)`, `status`.

### `reports`

| Column | Type |
|---|---|
| id | uuid PK |
| property_id | uuid FK → properties |
| reporter_id | uuid FK → users |
| reporter_name | varchar(120) |
| reason | varchar(120) |
| details | text |
| status | varchar(16) (`open`, `resolved`, `dismissed`) |
| created_at / resolved_at | timestamptz |

### `recent_views`

| Column | Type |
|---|---|
| id | uuid PK |
| user_id | uuid FK → users (cascade) |
| property_id | uuid FK → properties (cascade) |
| viewed_at | timestamptz |

Unique `(user_id, property_id)`; ordered by `viewed_at` on read.

### `refresh_tokens`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid FK → users (cascade) | |
| token_hash | varchar(64) unique | SHA-256 of token `jti` |
| expires_at | timestamptz | |
| revoked | boolean | rotation/logout |
| created_at | timestamptz | |

### `platform_settings`

Single-row key/value store (`key` PK, `value` jsonb, `updated_at`) used by the admin settings screen
(`siteName`, `supportEmail`, `supportPhone`, `autoApprove`, `emailNotifications`, `inquiryAlerts`, `moderationAlerts`, `defaultCity`).

## Relationships

```text
users 1 ──< properties (owner)
users 1 ──< favorites >── 1 properties
users 1 ──< inquiries >── 1 properties (client + owner)
users 1 ──< visits >── 1 properties
users 1 ──< recent_views >── 1 properties
users 1 ──< refresh_tokens
categories 1 ──< properties
cities 1 ──< properties
properties 1 ──< property_images
properties 1 ──< reports
```

## Referential rules

- Deleting a category/city referenced by at least one property returns **409** (no silent data loss).
- Deleting a user with owned listings returns **409**; suspend instead. The last active admin can never be demoted/deleted/suspended.
- Deleting a property cascades its images, favorites, inquiries, visits, reports and recent views.

## Migrations

```bash
cd backend
uv run alembic upgrade head
```

Initial revision: `backend/alembic/versions/0001_initial.py`.

## Seed

`uv run python -m app.seed` loads `app/seed_data.json` (derived from the original UI demo dataset) and is safe to rerun: users are matched by email, categories/cities by slug, properties by reference, and dependent rows are only created when missing. Set `SEED_ADMIN_PASSWORD` to override the demo password.
