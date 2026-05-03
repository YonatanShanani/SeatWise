import uuid
from datetime import date

from sqlalchemy import Date, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base


class Passenger(Base):
    __tablename__ = "passengers"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    reservation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("reservations.id", ondelete="CASCADE")
    )
    name: Mapped[str] = mapped_column(String(200))
    dob: Mapped[date] = mapped_column(Date)
    phone: Mapped[str] = mapped_column(String(50))
    type: Mapped[str] = mapped_column(String(10))  # adult | child | infant

    reservation: Mapped["Reservation"] = relationship(  # noqa: F821
        "Reservation", back_populates="passengers"
    )
