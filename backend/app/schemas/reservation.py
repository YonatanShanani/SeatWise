import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, model_validator

from app.models.reservation import ReservationSeat


class PassengerIn(BaseModel):
    name: str
    dob: date
    phone: str
    type: Literal["adult", "child", "infant"]


class PassengerOut(BaseModel):
    id: uuid.UUID
    name: str
    dob: date
    phone: str
    type: str

    model_config = ConfigDict(from_attributes=True)


class ReservationIn(BaseModel):
    flight_id: str
    seat_ids: list[str]
    passengers: list[PassengerIn]


class ReservationUpdateIn(BaseModel):
    seat_ids: list[str]
    passengers: list[PassengerIn]


class ReservationOut(BaseModel):
    id: uuid.UUID
    booking_date: datetime
    flight_id: str
    seats: list[str]
    passengers: list[PassengerOut]
    total_price: int
    status: str

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def extract_seat_ids(cls, data: object) -> object:
        if hasattr(data, "seats"):
            raw = data.seats  # type: ignore[union-attr]
            if raw and isinstance(raw[0], ReservationSeat):
                data.__dict__["seats"] = [rs.seat_id for rs in raw]
        return data
