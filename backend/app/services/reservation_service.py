import uuid
from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.constants import FLIGHT_ID, MAX_SEATS_PER_RESERVATION
from app.models.passenger import Passenger
from app.models.reservation import Reservation, ReservationSeat
from app.models.seat import Seat
from app.schemas.reservation import PassengerIn, ReservationIn


async def get_all_reservations(db: AsyncSession) -> list[Reservation]:
    result = await db.execute(
        select(Reservation)
        .options(
            selectinload(Reservation.passengers),
            selectinload(Reservation.seats),
        )
        .order_by(Reservation.booking_date.desc())
    )
    return list(result.scalars().all())


async def create_reservation(db: AsyncSession, payload: ReservationIn) -> Reservation:
    _validate_seat_count(payload.seat_ids)
    _validate_infant_ratio(payload.passengers)

    # Lock target seats to prevent double-booking
    result = await db.execute(
        select(Seat).where(Seat.id.in_(payload.seat_ids)).with_for_update()
    )
    seats = list(result.scalars().all())

    if len(seats) != len(payload.seat_ids):
        found = {s.id for s in seats}
        missing = [sid for sid in payload.seat_ids if sid not in found]
        raise HTTPException(status_code=404, detail=f"Seat IDs not found: {missing}")

    already_reserved = [s.id for s in seats if s.status == "reserved"]
    if already_reserved:
        raise HTTPException(
            status_code=409,
            detail=f"Seats already reserved: {already_reserved}",
        )

    for seat in seats:
        seat.status = "reserved"

    total = sum(s.price for s in seats)
    reservation = Reservation(
        flight_id=FLIGHT_ID,
        booking_date=datetime.now(UTC),
        total_price=total,
        status="active",
    )
    db.add(reservation)
    await db.flush()

    for seat in seats:
        db.add(ReservationSeat(reservation_id=reservation.id, seat_id=seat.id))

    for p in payload.passengers:
        db.add(
            Passenger(
                reservation_id=reservation.id,
                name=p.name,
                dob=p.dob,
                phone=p.phone,
                type=p.type,
            )
        )

    await db.commit()
    await db.refresh(reservation)
    return reservation


async def cancel_reservation(db: AsyncSession, reservation_id: uuid.UUID) -> Reservation:
    result = await db.execute(
        select(Reservation)
        .where(Reservation.id == reservation_id)
        .options(selectinload(Reservation.seats))
        .with_for_update()
    )
    reservation = result.scalar_one_or_none()

    if reservation is None:
        raise HTTPException(status_code=404, detail="Reservation not found")
    if reservation.status == "cancelled":
        raise HTTPException(status_code=409, detail="Reservation already cancelled")

    reservation.status = "cancelled"

    seat_ids = [rs.seat_id for rs in reservation.seats]
    if seat_ids:
        await db.execute(
            update(Seat).where(Seat.id.in_(seat_ids)).values(status="available")
        )

    await db.commit()

    # Reload with all relationships
    result2 = await db.execute(
        select(Reservation)
        .where(Reservation.id == reservation_id)
        .options(
            selectinload(Reservation.passengers),
            selectinload(Reservation.seats),
        )
    )
    return result2.scalar_one()


async def update_reservation(
    db: AsyncSession,
    reservation_id: uuid.UUID,
    seat_ids: list[str],
    passengers: list[PassengerIn],
) -> Reservation:
    _validate_seat_count(seat_ids)
    if len(passengers) != len(seat_ids):
        raise HTTPException(
            status_code=422,
            detail=f"Passenger count ({len(passengers)}) must match seat count ({len(seat_ids)})",
        )
    _validate_infant_ratio(passengers)

    # Load the reservation with its current seats
    result = await db.execute(
        select(Reservation)
        .where(Reservation.id == reservation_id)
        .options(selectinload(Reservation.seats), selectinload(Reservation.passengers))
        .with_for_update()
    )
    reservation = result.scalar_one_or_none()

    if reservation is None:
        raise HTTPException(status_code=404, detail="Reservation not found")
    if reservation.status == "cancelled":
        raise HTTPException(status_code=409, detail="Cannot edit a cancelled reservation")

    old_seat_ids = {rs.seat_id for rs in reservation.seats}
    new_seat_ids = set(seat_ids)

    # Lock all involved seats atomically (old ∪ new)
    all_involved = old_seat_ids | new_seat_ids
    seats_result = await db.execute(
        select(Seat).where(Seat.id.in_(all_involved)).with_for_update()
    )
    seats_by_id: dict[str, Seat] = {s.id: s for s in seats_result.scalars().all()}

    missing = [sid for sid in seat_ids if sid not in seats_by_id]
    if missing:
        raise HTTPException(status_code=404, detail=f"Seat IDs not found: {missing}")

    # New seats not previously owned by this reservation must be available
    truly_new = new_seat_ids - old_seat_ids
    taken = [sid for sid in truly_new if seats_by_id[sid].status == "reserved"]
    if taken:
        raise HTTPException(status_code=409, detail=f"Seats already reserved: {taken}")

    # Release seats dropped from the selection
    for sid in old_seat_ids - new_seat_ids:
        seats_by_id[sid].status = "available"

    # Reserve newly added seats
    for sid in truly_new:
        seats_by_id[sid].status = "reserved"

    # Replace join rows
    await db.execute(
        delete(ReservationSeat).where(ReservationSeat.reservation_id == reservation_id)
    )
    for sid in seat_ids:
        db.add(ReservationSeat(reservation_id=reservation.id, seat_id=sid))

    # Replace passengers
    await db.execute(
        delete(Passenger).where(Passenger.reservation_id == reservation_id)
    )
    for p in passengers:
        db.add(
            Passenger(
                reservation_id=reservation.id,
                name=p.name,
                dob=p.dob,
                phone=p.phone,
                type=p.type,
            )
        )

    reservation.total_price = sum(seats_by_id[sid].price for sid in seat_ids)

    await db.flush()
    await db.commit()

    result2 = await db.execute(
        select(Reservation)
        .where(Reservation.id == reservation_id)
        .options(
            selectinload(Reservation.passengers),
            selectinload(Reservation.seats),
        )
    )
    return result2.scalar_one()


def _validate_seat_count(seat_ids: list[str]) -> None:
    if len(seat_ids) == 0:
        raise HTTPException(status_code=422, detail="At least one seat is required")
    if len(seat_ids) > MAX_SEATS_PER_RESERVATION:
        raise HTTPException(
            status_code=422,
            detail=f"Cannot reserve more than {MAX_SEATS_PER_RESERVATION} seats",
        )


def _validate_infant_ratio(passengers: list[PassengerIn]) -> None:
    adults = sum(1 for p in passengers if p.type == "adult")
    infants = sum(1 for p in passengers if p.type == "infant")
    if infants > adults:
        raise HTTPException(
            status_code=422,
            detail=f"Too many infants: {infants} infant(s) but only {adults} adult(s)",
        )
