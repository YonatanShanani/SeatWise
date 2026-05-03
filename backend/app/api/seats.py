from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.seat import SeatOut
from app.services.seat_service import get_all_seats

router = APIRouter(prefix="/seats", tags=["seats"])


@router.get("", response_model=list[SeatOut])
async def list_seats(db: AsyncSession = Depends(get_db)) -> list[SeatOut]:
    seats = await get_all_seats(db)
    return [SeatOut.model_validate(s) for s in seats]
