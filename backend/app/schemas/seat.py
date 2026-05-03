from pydantic import BaseModel, ConfigDict


class SeatOut(BaseModel):
    id: str
    row: int
    col: str
    type: str
    price: int
    status: str

    model_config = ConfigDict(from_attributes=True)
