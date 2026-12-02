from io import BytesIO

from fastapi.testclient import TestClient
from PIL import Image

from tests.conftest import login


def _items(response):
    assert response.status_code == 200, response.text
    return response.json()["items"]


def _by_reference(client: TestClient, reference: str):
    items = _items(client.get("/api/v1/properties", params={"perPage": 100}))
    return next((item for item in items if item["reference"] == reference), None)


def test_public_listing_only_published(client: TestClient):
    response = client.get("/api/v1/properties", params={"perPage": 100})
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] == 14
    assert all(item["status"] == "published" for item in payload["items"])
    assert _by_reference(client, "REF-RAB-204") is None

    admin_headers = login(client, "admin")
    admin_pending = client.get(
        "/api/v1/admin/properties", params={"status": "pending", "perPage": 100}, headers=admin_headers
    )
    assert admin_pending.status_code == 200
    references = {item["reference"] for item in admin_pending.json()["items"]}
    assert {"REF-RAB-204", "REF-CAS-254"} <= references


def test_search_filters_sort_and_pagination(client: TestClient):
    city = client.get("/api/v1/properties", params={"city": "marrakech", "perPage": 100}).json()
    assert city["total"] >= 3
    assert all(item["cityId"] == "marrakech" for item in city["items"])

    rent_villas = client.get(
        "/api/v1/properties", params={"transaction": "location", "category": "villa", "perPage": 100}
    ).json()
    assert rent_villas["total"] >= 2
    assert all(item["transaction"] == "rent" and item["category"] == "villa" for item in rent_villas["items"])

    priced = client.get("/api/v1/properties", params={"minPrice": 2000000, "maxPrice": 5000000, "perPage": 100}).json()
    assert priced["total"] > 0
    assert all(2000000 <= item["price"] <= 5000000 for item in priced["items"])

    query = client.get("/api/v1/properties", params={"q": "Racine", "perPage": 100}).json()
    assert query["total"] > 0
    assert any("Racine" in item["title"] or item["district"] == "Racine" for item in query["items"])

    ascending = client.get("/api/v1/properties", params={"sort": "price-asc", "perPage": 100}).json()["items"]
    prices = [item["price"] for item in ascending]
    assert prices == sorted(prices)

    page = client.get("/api/v1/properties", params={"perPage": 5, "page": 2}).json()
    assert page["page"] == 2
    assert page["perPage"] == 5
    assert len(page["items"]) == 5
    assert page["totalPages"] == 3


def test_owner_create_submit_and_moderation_flow(client: TestClient):
    owner_headers = login(client, "owner")
    created = client.post(
        "/api/v1/properties",
        params={"status": "draft"},
        headers=owner_headers,
        json={
            "title": "Test appartement API",
            "description": "Annonce de test",
            "transaction": "sale",
            "category": "appartement",
            "cityId": "casablanca",
            "district": "Maarif",
            "price": 1500000,
            "surface": 90,
            "bedrooms": 2,
            "bathrooms": 1,
            "images": ["/images/properties/apartment-racine.jpg"],
        },
    )
    assert created.status_code == 201, created.text
    property = created.json()
    assert property["status"] == "draft"
    assert property["ownerId"]
    assert property["images"] == ["/images/properties/apartment-racine.jpg"]

    assert client.get(f"/api/v1/properties/{property['id']}").status_code == 404
    own = client.get(f"/api/v1/properties/{property['id']}", headers=owner_headers)
    assert own.status_code == 200

    submitted = client.post(f"/api/v1/properties/{property['id']}/submit", headers=owner_headers)
    assert submitted.status_code == 200
    assert submitted.json()["status"] == "pending"
    assert client.get(f"/api/v1/properties/{property['id']}").status_code == 404

    admin_headers = login(client, "admin")
    approved = client.post(f"/api/v1/admin/properties/{property['id']}/approve", json={}, headers=admin_headers)
    assert approved.status_code == 200
    assert approved.json()["status"] == "published"
    assert client.get(f"/api/v1/properties/{property['id']}").status_code == 200


def test_owner_cannot_edit_other_listing(client: TestClient):
    owner_headers = login(client, "owner")
    other = client.get("/api/v1/properties", params={"q": "REF-MAR-218", "perPage": 10}).json()["items"][0]
    response = client.put(f"/api/v1/properties/{other['id']}", headers=owner_headers, json={"title": "Piratage"})
    assert response.status_code == 403


def test_published_edit_requires_remoderation(client: TestClient):
    owner_headers = login(client, "owner")
    own = client.get("/api/v1/owner/properties", headers=owner_headers).json()
    published = next(item for item in own if item["status"] == "published")
    updated = client.put(
        f"/api/v1/properties/{published['id']}",
        headers=owner_headers,
        json={"title": "Titre modifié par le propriétaire"},
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "pending"
    assert client.get(f"/api/v1/properties/{published['id']}").status_code == 404


def test_property_validation(client: TestClient):
    owner_headers = login(client, "owner")
    response = client.post(
        "/api/v1/properties",
        headers=owner_headers,
        json={"title": "x", "category": "appartement", "cityId": "casablanca", "price": 100},
    )
    assert response.status_code == 422

    unknown_city = client.post(
        "/api/v1/properties",
        headers=owner_headers,
        json={"title": "Annonce valide", "category": "appartement", "cityId": "atlantide", "price": 100},
    )
    assert unknown_city.status_code == 422


def _png_bytes() -> bytes:
    buffer = BytesIO()
    Image.new("RGB", (12, 12), color=(20, 40, 80)).save(buffer, format="PNG")
    return buffer.getvalue()


def test_image_upload_and_rejection(client: TestClient):
    owner_headers = login(client, "owner")
    upload = client.post(
        "/api/v1/uploads",
        headers=owner_headers,
        files={"files": ("photo.png", _png_bytes(), "image/png")},
    )
    assert upload.status_code == 201, upload.text
    files = upload.json()["files"]
    assert files and files[0]["url"].startswith("/uploads/")

    invalid = client.post(
        "/api/v1/uploads",
        headers=owner_headers,
        files={"files": ("note.txt", b"not an image", "text/plain")},
    )
    assert invalid.status_code == 415
