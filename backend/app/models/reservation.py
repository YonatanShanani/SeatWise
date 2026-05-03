import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base


class ReservationSeat(Base):
    __tablename__ = "reservation_seats"

    reservation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("reservations.id", ondelete="CASCADE"), primary_key=True
    )
    seat_id: Mapped[str] = mapped_column(
        ForeignKey("seats.id"), primary_key=True
    )


class Reservation(Base):
    __tablename__ = "reservations"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    flight_id: Mapped[str] = mapped_column(String(20))
    booking_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow
    )
    total_price: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(10), default="active")  # active | cancelled

    passengers: Mapped[list["Passenger"]] = relationship(  # noqa: F821
        "Passenger",
        back_populates="reservation",
        lazy="selectin",
        cascade="all, delete-orphan",
    )
    seats: Mapped[list[ReservationSeat]] = relationship(
        "ReservationSeat",
        lazy="selectin",
        cascade="all, delete-orphan",
    )
