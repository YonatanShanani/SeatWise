import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.seat_service import seed_seats


async def test_get_seats_returns_60(client: AsyncClient):
    resp = await client.get("/api/seats")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 60


async def test_seat_structure(client: AsyncClient):
    resp = await client.get("/api/seats")
    seat = resp.json()[0]
    assert "id" in seat
    assert "row" in seat
    assert "col" in seat
    assert "type" in seat
    assert "price" in seat
    assert "status" in seat


async def test_all_seats_initially_available(client: AsyncClient):
    resp = await client.get("/api/seats")
    statuses = {s["status"] for s in resp.json()}
    assert statuses == {"available"}


async def test_seat_types_correct(client: AsyncClient):
    resp = await client.get("/api/seats")
    seats = {s["id"]: s for s in resp.json()}
    assert seats["1A"]["type"] == "window"
    assert seats["1B"]["type"] == "middle"
    assert seats["1C"]["type"] == "aisle"
    assert seats["1D"]["type"] == "aisle"
    assert seats["1E"]["type"] == "middle"
    assert seats["1F"]["type"] == "window"


async def test_seat_prices_correct(client: AsyncClient):
    resp = await client.get("/api/seats")
    seats = {s["id"]: s for s in resp.json()}
    assert seats["1A"]["price"] == 200
    assert seats["1C"]["price"] == 100
    assert seats["1B"]["price"] == 150


async def test_seed_is_idempotent(db: AsyncSession):
    await seed_seats(db)  # called again - should be a no-op
    from sqlalchemy import func, select
    from app.models.seat import Seat
    count = await db.scalar(select(func.count()).select_from(Seat))
    assert count == 60
