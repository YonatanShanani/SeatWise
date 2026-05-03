from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import COLS, ROWS
from app.models.seat import Seat
from app.services.pricing_service import col_to_price, col_to_type


async def get_all_seats(db: AsyncSession) -> list[Seat]:
    result = await db.execute(select(Seat).order_by(Seat.row, Seat.col))
    return list(result.scalars().all())


async def seed_seats(db: AsyncSession) -> None:
    count = await db.scalar(select(func.count()).select_from(Seat))
    if count and count > 0:
        return

    seats = [
        Seat(
            id=f"{row}{col}",
            row=row,
            col=col,
            type=col_to_type(col),
            price=col_to_price(col),
            status="available",
        )
        for row in ROWS
        for col in COLS
    ]
    db.add_all(seats)
    await db.commit()
