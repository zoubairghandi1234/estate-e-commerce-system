from fastapi.testclient import TestClient

from tests.conftest import login


def test_login_and_profile(client: TestClient):
    response = client.post("/api/v1/auth/login", json={"email": "admin@marocimmo.ma", "password": "demo1234"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["tokenType"] == "bearer"
    assert payload["accessToken"]
    assert payload["refreshToken"]
    assert payload["user"]["role"] == "admin"
    assert payload["user"]["memberSince"] == "2021"

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {payload['accessToken']}"})
    assert me.status_code == 200
    assert me.json()["email"] == "admin@marocimmo.ma"


def test_register_duplicate_and_invalid_login(client: TestClient):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Test Client",
            "email": "new.client@example.ma",
            "password": "password123",
            "phone": "+212 6 00 00 00 00",
            "city": "Rabat",
            "role": "client",
        },
    )
    assert response.status_code == 201
    assert response.json()["user"]["role"] == "client"

    duplicate = client.post(
        "/api/v1/auth/register",
        json={"name": "Test Client", "email": "new.client@example.ma", "password": "password123", "role": "client"},
    )
    assert duplicate.status_code == 409

    wrong = client.post("/api/v1/auth/login", json={"email": "admin@marocimmo.ma", "password": "wrong-password"})
    assert wrong.status_code == 401

    unknown = client.post("/api/v1/auth/login", json={"email": "nobody@example.ma", "password": "password123"})
    assert unknown.status_code == 401


def test_protected_and_role_guard(client: TestClient):
    assert client.get("/api/v1/auth/me").status_code == 401
    client_headers = login(client, "client")
    assert client.get("/api/v1/admin/users", headers=client_headers).status_code == 403
    assert client.get("/api/v1/inquiries", headers=client_headers).status_code == 200


def test_refresh_rotation_and_logout(client: TestClient):
    login_response = client.post("/api/v1/auth/login", json={"email": "client@marocimmo.ma", "password": "demo1234"})
    tokens = login_response.json()

    refreshed = client.post("/api/v1/auth/refresh", json={"refreshToken": tokens["refreshToken"]})
    assert refreshed.status_code == 200
    new_tokens = refreshed.json()
    assert new_tokens["refreshToken"] != tokens["refreshToken"]

    reused = client.post("/api/v1/auth/refresh", json={"refreshToken": tokens["refreshToken"]})
    assert reused.status_code == 401

    logout = client.post(
        "/api/v1/auth/logout",
        json={"refreshToken": new_tokens["refreshToken"]},
        headers={"Authorization": f"Bearer {new_tokens['accessToken']}"},
    )
    assert logout.status_code == 200
    after_logout = client.post("/api/v1/auth/refresh", json={"refreshToken": new_tokens["refreshToken"]})
    assert after_logout.status_code == 401


def test_suspended_account_cannot_login(client: TestClient):
    response = client.post("/api/v1/auth/login", json={"email": "leila.chraibi@email.ma", "password": "demo1234"})
    assert response.status_code == 403


def test_change_password(client: TestClient):
    headers = login(client, "client")
    response = client.post(
        "/api/v1/auth/change-password",
        json={"currentPassword": "demo1234", "nextPassword": "newpassword123"},
        headers=headers,
    )
    assert response.status_code == 200
    assert (
        client.post("/api/v1/auth/login", json={"email": "client@marocimmo.ma", "password": "demo1234"}).status_code
        == 401
    )
    assert (
        client.post(
            "/api/v1/auth/login", json={"email": "client@marocimmo.ma", "password": "newpassword123"}
        ).status_code
        == 200
    )
