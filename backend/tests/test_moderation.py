from fastapi.testclient import TestClient

from tests.conftest import login

PENDING_REFERENCE = "REF-RAB-204"


def _pending_id(client: TestClient, headers: dict[str, str]) -> str:
    queue = client.get("/api/v1/admin/properties/pending", headers=headers).json()
    return next(item["id"] for item in queue if item["reference"] == PENDING_REFERENCE)


def test_moderation_queue_and_review(client: TestClient):
    admin_headers = login(client, "admin")
    queue = client.get("/api/v1/admin/properties/pending", headers=admin_headers)
    assert queue.status_code == 200
    references = {item["reference"] for item in queue.json()}
    assert {"REF-RAB-204", "REF-CAS-254"} <= references

    review = client.get(f"/api/v1/admin/properties/{_pending_id(client, admin_headers)}/review", headers=admin_headers)
    assert review.status_code == 200
    assert review.json()["status"] == "pending"
    assert review.json()["ownerName"]


def test_approve_publishes_listing(client: TestClient):
    admin_headers = login(client, "admin")
    property_id = _pending_id(client, admin_headers)
    approved = client.post(
        f"/api/v1/admin/properties/{property_id}/approve", json={"note": "Dossier conforme"}, headers=admin_headers
    )
    assert approved.status_code == 200
    payload = approved.json()
    assert payload["status"] == "published"
    assert payload["verified"] is True
    assert payload["publishedAt"]
    assert client.get(f"/api/v1/properties/{property_id}").status_code == 200


def test_reject_requires_reason(client: TestClient):
    admin_headers = login(client, "admin")
    property_id = _pending_id(client, admin_headers)

    missing = client.post(f"/api/v1/admin/properties/{property_id}/reject", json={}, headers=admin_headers)
    assert missing.status_code == 422

    rejected = client.post(
        f"/api/v1/admin/properties/{property_id}/reject",
        json={"reason": "Photos insuffisantes et surface incohérente."},
        headers=admin_headers,
    )
    assert rejected.status_code == 200
    payload = rejected.json()
    assert payload["status"] == "rejected"
    assert payload["rejectionReason"].startswith("Photos insuffisantes")
    assert client.get(f"/api/v1/properties/{property_id}").status_code == 404


def test_request_changes(client: TestClient):
    admin_headers = login(client, "admin")
    property_id = _pending_id(client, admin_headers)
    response = client.post(
        f"/api/v1/admin/properties/{property_id}/request-changes",
        json={"message": "Merci de préciser le titre foncier."},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert response.json()["status"] == "changes_requested"
    assert response.json()["adminMessage"] == "Merci de préciser le titre foncier."


def test_owner_cannot_moderate(client: TestClient):
    admin_headers = login(client, "admin")
    owner_headers = login(client, "owner")
    property_id = _pending_id(client, admin_headers)
    response = client.post(f"/api/v1/admin/properties/{property_id}/approve", json={}, headers=owner_headers)
    assert response.status_code == 403


def test_invalid_transitions(client: TestClient):
    admin_headers = login(client, "admin")
    published = client.get("/api/v1/properties", params={"perPage": 1}).json()["items"][0]
    rejected = client.post(
        f"/api/v1/admin/properties/{published['id']}/reject",
        json={"reason": "Ce bien est déjà publié."},
        headers=admin_headers,
    )
    assert rejected.status_code == 400

    missing = client.post(
        "/api/v1/admin/properties/00000000-0000-0000-0000-000000000000/approve", json={}, headers=admin_headers
    )
    assert missing.status_code == 404
