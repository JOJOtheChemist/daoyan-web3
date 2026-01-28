
import time
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.api import deps
from app.models.user import User
from app.schemas import order as order_schemas
from app.services import order_service

router = APIRouter()

@router.get("/", response_model=List[order_schemas.Order])
async def read_orders(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve current user's orders.
    """
    orders = await order_service.get_user_orders(db, user_id=current_user.id, skip=skip, limit=limit)
    return orders

@router.post("/", response_model=order_schemas.Order)
async def create_order(
    *,
    db: AsyncSession = Depends(deps.get_db),
    order_in: order_schemas.OrderCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new order.
    """
    order = await order_service.create_order(db=db, user_id=current_user.id, obj_in=order_in)
    return order

@router.get("/{id}", response_model=order_schemas.Order)
async def read_order(
    *,
    db: AsyncSession = Depends(deps.get_db),
    id: str,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get order by ID.
    """
    order = await order_service.get_order_by_id(db=db, id=id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id and "admin" not in (current_user.role or []):
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return order
