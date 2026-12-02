from __future__ import annotations

import os
from pathlib import Path

os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/maroc_immo_test"
)
os.environ["UPLOAD_DIR"] = str(Path("/tmp/opencode/maroc-immo-test-uploads"))
os.environ["SECRET_KEY"] = "test-secret-key-not-for-production"

import pytest  # noqa: E402
from argon2 import PasswordHasher  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.core import security  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed_database  # noqa: E402

security.password_hasher = PasswordHasher(time_cost=1, memory_cost=8192, parallelism=1)

PASSWORDS = {
    "admin": ("admin@marocimmo.ma", "demo1234"),
    "owner": ("owner@marocimmo.ma", "demo1234"),
    "client": ("client@marocimmo.ma", "demo1234"),
}


@pytest.fixture(scope="session", autouse=True)
def schema():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        seed_database(session)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db):
    with TestClient(app) as test_client:
        yield test_client


def login(client: TestClient, role: str = "admin") -> dict[str, str]:
    email, password = PASSWORDS[role]
    response = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['accessToken']}"}


@pytest.fixture()
def admin_headers(client):
    return login(client, "admin")


@pytest.fixture()
def owner_headers(client):
    return login(client, "owner")


@pytest.fixture()
def client_headers(client):
    return login(client, "client")
