from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.api import deps
from app.models.guest import Guest
from app.schemas.guest import Guest as GuestSchema

router = APIRouter()

@router.get("/", response_model=List[GuestSchema])
async def read_guests(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100
):
    """
    Retrieve guests.
    """
    result = await db.execute(select(Guest).offset(skip).limit(limit))
    guests = result.scalars().all()
    return guests
