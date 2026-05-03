import pytest
from httpx import AsyncClient

from tests.conftest import ADULT_PASSENGER


def _make_payload(seat_ids: list[str], passengers: list[dict] | None = None):
    if passengers is None:
        passengers = [ADULT_PASSENGER]
    return {"flight_id": "SW001", "seat_ids": seat_ids, "passengers": passengers}


# ── Happy paths ────────────────────────────────────────────────────────────────

async def test_create_single_seat(client: AsyncClient):
    resp = await client.post("/api/reservations", json=_make_payload(["1A"]))
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "active"
    assert "1A" in data["seats"]
    assert data["total_price"] == 200
    assert data["flight_id"] == "SW001"


async def test_create_multiple_seats_total_price(client: AsyncClient):
    resp = await client.post(
        "/api/reservations",
        json=_make_payload(["2A", "2C"], [ADULT_PASSENGER, ADULT_PASSENGER]),
    )
    assert resp.status_code == 201
    assert resp.json()["total_price"] == 300  # 200 + 100


async def test_seat_becomes_reserved_after_booking(client: AsyncClient):
    await client.post("/api/reservations", json=_make_payload(["3B"]))
    seats_resp = await client.get("/api/seats")
    seat_3b = next(s for s in seats_resp.json() if s["id"] == "3B")
    assert seat_3b["status"] == "reserved"


async def test_list_reservations_includes_created(client: AsyncClient):
    await client.post("/api/reservations", json=_make_payload(["4C"]))
    resp = await client.get("/api/reservations")
    assert resp.status_code == 200
    ids = [r["id"] for r in resp.json()]
    assert len(ids) >= 1


async def test_cancel_reservation(client: AsyncClient):
    create_resp = await client.post("/api/reservations", json=_make_payload(["5D"]))
    reservation_id = create_resp.json()["id"]

    cancel_resp = await client.patch(f"/api/reservations/{reservation_id}/cancel")
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["status"] == "cancelled"


async def test_seat_freed_after_cancel(client: AsyncClient):
    create_resp = await client.post("/api/reservations", json=_make_payload(["6E"]))
    reservation_id = create_resp.json()["id"]

    await client.patch(f"/api/reservations/{reservation_id}/cancel")

    seats_resp = await client.get("/api/seats")
    seat_6e = next(s for s in seats_resp.json() if s["id"] == "6E")
    assert seat_6e["status"] == "available"


async def test_reservation_contains_passengers(client: AsyncClient):
    resp = await client.post("/api/reservations", json=_make_payload(["7F"]))
    assert len(resp.json()["passengers"]) == 1
    assert resp.json()["passengers"][0]["name"] == "Test User"


# ── Validation failures ────────────────────────────────────────────────────────

async def test_over_capacity(client: AsyncClient):
    ten_seats = [f"{r}A" for r in range(1, 11)]  # 10 seats
    passengers = [ADULT_PASSENGER] * 10
    resp = await client.post(
        "/api/reservations", json=_make_payload(ten_seats, passengers)
    )
    assert resp.status_code == 422


async def test_infant_exceeds_adult(client: AsyncClient):
    passengers = [
        {"name": "Adult", "dob": "1990-01-01", "phone": "111", "type": "adult"},
        {"name": "Infant1", "dob": "2023-01-01", "phone": "222", "type": "infant"},
        {"name": "Infant2", "dob": "2023-06-01", "phone": "333", "type": "infant"},
    ]
    resp = await client.post(
        "/api/reservations",
        json=_make_payload(["8A", "8B", "8C"], passengers),
    )
    assert resp.status_code == 422


async def test_double_booking_same_seat(client: AsyncClient):
    await client.post("/api/reservations", json=_make_payload(["9A"]))
    resp = await client.post("/api/reservations", json=_make_payload(["9A"]))
    assert resp.status_code == 409


async def test_cancel_nonexistent_reservation(client: AsyncClient):
    fake_id = "00000000-0000-0000-0000-000000000000"
    resp = await client.patch(f"/api/reservations/{fake_id}/cancel")
    assert resp.status_code == 404


async def test_cancel_already_cancelled(client: AsyncClient):
    create_resp = await client.post("/api/reservations", json=_make_payload(["10B"]))
    reservation_id = create_resp.json()["id"]
    await client.patch(f"/api/reservations/{reservation_id}/cancel")

    resp = await client.patch(f"/api/reservations/{reservation_id}/cancel")
    assert resp.status_code == 409


async def test_empty_seat_ids(client: AsyncClient):
    resp = await client.post("/api/reservations", json=_make_payload([]))
    assert resp.status_code == 422
