import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db.session import get_db
from app.models.base import Base
from app.models import Seat, Reservation, ReservationSeat, Passenger  # noqa: F401 - register models
from app.services.seat_service import seed_seats

import os

# Override with a real PostgreSQL URL to test against the production database engine:
#   TEST_DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/seatwise pytest
# Defaults to SQLite so tests run without any external dependencies.
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL", "sqlite+aiosqlite:///:memory:")


@pytest.fixture
async def db():
    engine = create_async_engine(TEST_DATABASE_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with session_factory() as session:
        await seed_seats(session)
        yield session

    await engine.dispose()


@pytest.fixture
async def client(db: AsyncSession):
    from app.main import app

    async def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


ADULT_PASSENGER = {
    "name": "Test User",
    "dob": "1990-01-01",
    "phone": "123456789",
    "type": "adult",
}
