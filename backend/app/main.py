from contextlib import asynccontextmanager

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.reservations import router as reservations_router
from app.api.seats import router as seats_router
from app.core.config import settings
from app.db.session import AsyncSessionLocal, engine
from app.models.base import Base
import app.models  # noqa: F401 - registers all ORM models with Base.metadata
from app.services.seat_service import seed_seats

log = structlog.get_logger()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Create tables (idempotent - safe for both SQLite dev and PostgreSQL prod)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as db:
        await seed_seats(db)
    log.info("SeatWise API started - 60 seats ready")
    yield


app = FastAPI(title="SeatWise API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(seats_router, prefix="/api")
app.include_router(reservations_router, prefix="/api")
