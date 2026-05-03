from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base


class Seat(Base):
    __tablename__ = "seats"

    id: Mapped[str] = mapped_column(String(3), primary_key=True)  # e.g. "1A", "10F"
    row: Mapped[int]
    col: Mapped[str] = mapped_column(String(1))
    type: Mapped[str] = mapped_column(String(10))   # window | aisle | middle
    price: Mapped[int]
    status: Mapped[str] = mapped_column(String(10), default="available")  # available | reserved
