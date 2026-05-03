import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.reservation import ReservationIn, ReservationOut, ReservationUpdateIn
from app.services.reservation_service import (
    cancel_reservation,
    create_reservation,
    get_all_reservations,
    update_reservation,
)

router = APIRouter(prefix="/reservations", tags=["reservations"])


@router.get("", response_model=list[ReservationOut])
async def list_reservations(db: AsyncSession = Depends(get_db)) -> list[ReservationOut]:
    reservations = await get_all_reservations(db)
    return [ReservationOut.model_validate(r) for r in reservations]


@router.post("", response_model=ReservationOut, status_code=201)
async def book(
    payload: ReservationIn, db: AsyncSession = Depends(get_db)
) -> ReservationOut:
    reservation = await create_reservation(db, payload)
    return ReservationOut.model_validate(reservation)


@router.patch("/{reservation_id}", response_model=ReservationOut)
async def update(
    reservation_id: uuid.UUID,
    payload: ReservationUpdateIn,
    db: AsyncSession = Depends(get_db),
) -> ReservationOut:
    reservation = await update_reservation(db, reservation_id, payload.seat_ids, payload.passengers)
    return ReservationOut.model_validate(reservation)


@router.patch("/{reservation_id}/cancel", response_model=ReservationOut)
async def cancel(
    reservation_id: uuid.UUID, db: AsyncSession = Depends(get_db)
) -> ReservationOut:
    reservation = await cancel_reservation(db, reservation_id)
    return ReservationOut.model_validate(reservation)
