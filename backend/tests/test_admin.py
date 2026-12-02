from fastapi.testclient import TestClient

from tests.conftest import login


def _user(client: TestClient, headers: dict[str, str], email: str) -> dict:
    users = client.get("/api/v1/admin/users", headers=headers).json()
    return next(user for user in users if user["email"] == email)


def test_admin_user_management(client: TestClient):
    admin_headers = login(client, "admin")
    users = client.get("/api/v1/admin/users", headers=admin_headers)
    assert users.status_code == 200
    assert len(users.json()) == 11

    mehdi = _user(client, admin_headers, "mehdi.alaoui@email.ma")
    suspended = client.patch(
        f"/api/v1/admin/users/{mehdi['id']}/status", json={"status": "suspended"}, headers=admin_headers
    )
    assert suspended.status_code == 200
    assert suspended.json()["status"] == "suspended"
    assert (
        client.post("/api/v1/auth/login", json={"email": "mehdi.alaoui@email.ma", "password": "demo1234"}).status_code
        == 403
    )

    restored = client.patch(
        f"/api/v1/admin/users/{mehdi['id']}/status", json={"status": "active"}, headers=admin_headers
    )
    assert restored.status_code == 200

    admin = _user(client, admin_headers, "admin@marocimmo.ma")
    assert (
        client.patch(
            f"/api/v1/admin/users/{admin['id']}/status", json={"status": "suspended"}, headers=admin_headers
        ).status_code
        == 409
    )
    assert (
        client.patch(
            f"/api/v1/admin/users/{admin['id']}/role", json={"role": "client"}, headers=admin_headers
        ).status_code
        == 409
    )
    assert client.delete(f"/api/v1/admin/users/{admin['id']}", headers=admin_headers).status_code == 409

    owner = _user(client, admin_headers, "owner@marocimmo.ma")
    assert client.delete(f"/api/v1/admin/users/{owner['id']}", headers=admin_headers).status_code == 409

    leila = _user(client, admin_headers, "leila.chraibi@email.ma")
    assert client.delete(f"/api/v1/admin/users/{leila['id']}", headers=admin_headers).status_code == 200

    client_user = _user(client, admin_headers, "client@marocimmo.ma")
    promoted = client.patch(
        f"/api/v1/admin/users/{client_user['id']}/role", json={"role": "owner"}, headers=admin_headers
    )
    assert promoted.status_code == 200
    assert promoted.json()["role"] == "owner"


def test_owner_and_client_aggregates(client: TestClient):
    admin_headers = login(client, "admin")
    owners = client.get("/api/v1/admin/owners", headers=admin_headers)
    assert owners.status_code == 200
    owner = next(item for item in owners.json() if item["email"] == "owner@marocimmo.ma")
    assert owner["propertyCount"] >= 5
    assert owner["publishedCount"] >= 1

    clients = client.get("/api/v1/admin/clients", headers=admin_headers)
    assert clients.status_code == 200
    client_row = next(item for item in clients.json() if item["email"] == "client@marocimmo.ma")
    assert client_row["inquiryCount"] >= 1
    assert client_row["favoriteCount"] == 3


def test_categories_and_cities_protection(client: TestClient):
    admin_headers = login(client, "admin")
    categories = client.get("/api/v1/categories")
    assert categories.status_code == 200
    assert len(categories.json()) == 6

    created = client.post(
        "/api/v1/admin/categories",
        json={"label": "Chalet", "plural": "Chalets", "description": "Chalets de montagne"},
        headers=admin_headers,
    )
    assert created.status_code == 201
    assert created.json()["id"] == "chalet"
    assert created.json()["label"] == "Chalet"

    duplicate = client.post("/api/v1/admin/categories", json={"label": "Chalet"}, headers=admin_headers)
    assert duplicate.status_code == 409

    assert client.delete("/api/v1/admin/categories/chalet", headers=admin_headers).status_code == 200
    assert client.delete("/api/v1/admin/categories/villa", headers=admin_headers).status_code == 409

    cities = client.get("/api/v1/cities")
    assert cities.status_code == 200
    assert len(cities.json()) == 8

    city = client.post(
        "/api/v1/admin/cities",
        json={"name": "Dakhla", "region": "Dakhla-Oued Ed-Dahab", "districts": "Centre, Corniche"},
        headers=admin_headers,
    )
    assert city.status_code == 201
    assert city.json()["id"] == "dakhla"
    assert city.json()["districts"] == ["Centre", "Corniche"]

    assert client.delete("/api/v1/admin/cities/dakhla", headers=admin_headers).status_code == 200
    assert client.delete("/api/v1/admin/cities/casablanca", headers=admin_headers).status_code == 409


def test_settings_and_reports(client: TestClient):
    admin_headers = login(client, "admin")
    settings = client.get("/api/v1/settings")
    assert settings.status_code == 200
    assert settings.json()["siteName"] == "MAROC IMMO"

    updated = client.put(
        "/api/v1/admin/settings",
        json={"siteName": "MAROC IMMO TEST", "autoApprove": True},
        headers=admin_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["siteName"] == "MAROC IMMO TEST"
    assert updated.json()["autoApprove"] is True

    reports = client.get("/api/v1/admin/reports", headers=admin_headers)
    assert reports.status_code == 200
    assert len(reports.json()) == 3
    first = reports.json()[0]
    assert first["property"] is not None
    resolved = client.put(
        f"/api/v1/admin/reports/{first['id']}/status", json={"status": "resolved"}, headers=admin_headers
    )
    assert resolved.status_code == 200
    assert resolved.json()["status"] == "resolved"
    assert resolved.json()["resolvedAt"]


def test_dashboards(client: TestClient):
    admin_headers = login(client, "admin")
    admin_dashboard = client.get("/api/v1/dashboard/admin", headers=admin_headers)
    assert admin_dashboard.status_code == 200
    assert admin_dashboard.json()["properties"] == 23
    assert admin_dashboard.json()["users"] == 11
    assert admin_dashboard.json()["cityDistribution"]

    owner_headers = login(client, "owner")
    owner_dashboard = client.get("/api/v1/dashboard/owner", headers=owner_headers)
    assert owner_dashboard.status_code == 200
    assert owner_dashboard.json()["total"] >= 5
    assert len(owner_dashboard.json()["weeklyViews"]) == 7

    client_headers = login(client, "client")
    client_dashboard = client.get("/api/v1/dashboard/client", headers=client_headers)
    assert client_dashboard.status_code == 200
    assert client_dashboard.json()["favoritesCount"] == 3
    assert client_dashboard.json()["upcomingVisits"]

    assert client.get("/api/v1/dashboard/admin", headers=client_headers).status_code == 403


def test_user_directory(client: TestClient):
    client_headers = login(client, "client")
    directory = client.get("/api/v1/users/directory", headers=client_headers)
    assert directory.status_code == 200
    assert all("email" in user for user in directory.json())
    assert client.get("/api/v1/users/directory").status_code == 401
