from datetime import date, timedelta

from fastapi.testclient import TestClient

from tests.conftest import login


def _published_id(client: TestClient, reference: str = "REF-CAS-1042") -> str:
    items = client.get("/api/v1/properties", params={"perPage": 100}).json()["items"]
    return next(item["id"] for item in items if item["reference"] == reference)


def _pending_id(client: TestClient, headers: dict[str, str], reference: str = "REF-RAB-204") -> str:
    items = client.get(
        "/api/v1/admin/properties", params={"status": "pending", "perPage": 100}, headers=headers
    ).json()["items"]
    return next(item["id"] for item in items if item["reference"] == reference)


def test_favorites_are_unique_and_visibility_checked(client: TestClient):
    client_headers = login(client, "client")
    property_id = _published_id(client)

    initial = client.get("/api/v1/favorites", headers=client_headers)
    assert initial.status_code == 200
    assert len(initial.json()["ids"]) == 3

    added = client.post(f"/api/v1/favorites/{property_id}", headers=client_headers)
    assert added.status_code == 200
    assert added.json()["favorited"] is True
    assert len(added.json()["ids"]) == 3

    removed = client.delete(f"/api/v1/favorites/{property_id}", headers=client_headers)
    assert removed.status_code == 200
    assert removed.json()["favorited"] is False
    assert property_id not in removed.json()["ids"]

    admin_headers = login(client, "admin")
    pending = _pending_id(client, admin_headers)
    hidden = client.post(f"/api/v1/favorites/{pending}", headers=client_headers)
    assert hidden.status_code == 404

    anonymous = client.post(f"/api/v1/favorites/{property_id}")
    assert anonymous.status_code == 401


def test_inquiry_workflow_and_permissions(client: TestClient):
    client_headers = login(client, "client")
    owner_headers = login(client, "owner")
    property_id = _published_id(client)

    created = client.post(
        "/api/v1/inquiries",
        headers=client_headers,
        json={"propertyId": property_id, "message": "Bonjour, ce bien est-il toujours disponible ?"},
    )
    assert created.status_code == 201, created.text
    inquiry = created.json()
    assert inquiry["status"] == "sent"
    assert inquiry["clientName"] == "Salma Bennani"

    owner_list = client.get("/api/v1/inquiries", headers=owner_headers).json()
    assert any(item["id"] == inquiry["id"] for item in owner_list)

    forbidden = client.post(
        f"/api/v1/inquiries/{inquiry['id']}/reply", json={"message": "Réponse client"}, headers=client_headers
    )
    assert forbidden.status_code == 403

    reply = client.post(
        f"/api/v1/inquiries/{inquiry['id']}/reply",
        json={"message": "Oui, disponible."},
        headers=owner_headers,
    )
    assert reply.status_code == 200
    assert reply.json()["status"] == "replied"
    assert reply.json()["reply"] == "Oui, disponible."
    assert reply.json()["repliedAt"]

    closed = client.put(f"/api/v1/inquiries/{inquiry['id']}/status", json={"status": "closed"}, headers=client_headers)
    assert closed.status_code == 200
    assert closed.json()["status"] == "closed"

    owner_cannot_create = client.post(
        "/api/v1/inquiries", headers=owner_headers, json={"propertyId": property_id, "message": "Bonjour"}
    )
    assert owner_cannot_create.status_code == 403


def test_visit_workflow_and_permissions(client: TestClient):
    client_headers = login(client, "client")
    owner_headers = login(client, "owner")
    property_id = _published_id(client)
    target = (date.today() + timedelta(days=20)).isoformat()

    created = client.post(
        "/api/v1/visits",
        headers=client_headers,
        json={"propertyId": property_id, "date": target, "time": "11:00", "note": "Avec mon conjoint"},
    )
    assert created.status_code == 201, created.text
    visit = created.json()
    assert visit["status"] == "pending"
    assert visit["date"] == target

    client_cannot_confirm = client.put(
        f"/api/v1/visits/{visit['id']}/status", json={"status": "confirmed"}, headers=client_headers
    )
    assert client_cannot_confirm.status_code == 400

    confirmed = client.put(f"/api/v1/visits/{visit['id']}/status", json={"status": "confirmed"}, headers=owner_headers)
    assert confirmed.status_code == 200
    assert confirmed.json()["status"] == "confirmed"

    cancelled = client.put(f"/api/v1/visits/{visit['id']}/status", json={"status": "cancelled"}, headers=client_headers)
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"

    past = client.post(
        "/api/v1/visits",
        headers=client_headers,
        json={"propertyId": property_id, "date": "2020-01-01", "time": "10:00"},
    )
    assert past.status_code == 422

    owner_list = client.get("/api/v1/visits", headers=owner_headers).json()
    assert all(item["ownerId"] == visit["ownerId"] for item in owner_list)
