
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.order import Order
from app.models.user import User
from app.models.activity import Activity
from app.schemas.order import OrderCreate # Need to create this schema

async def create_order(
    db: AsyncSession, 
    user_id: str, 
    obj_in: OrderCreate
) -> Order:
    # 1. Check if item exists (Simplified logic, real app needs robust checks)
    # item = await db.get(Activity, obj_in.item_id)
    # if not item:
    #     raise ValueError("Item not found")

    # 2. Check for duplicate orders if necessary
    # ...

    # 3. Create Order
    db_obj = Order(
        id=obj_in.id or f"ord_{user_id}_{int(time.time())}", # Generate ID if not provided
        user_id=user_id,
        item_id=obj_in.item_id,
        item_type=obj_in.item_type,
        amount=obj_in.amount,
        currency=obj_in.currency,
        status=0, # Pending
        payment_method=obj_in.payment_method
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def get_user_orders(
    db: AsyncSession, 
    user_id: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[Order]:
    query = select(Order).where(Order.user_id == user_id).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

async def get_order_by_id(db: AsyncSession, id: str) -> Optional[Order]:
    return await db.get(Order, id)
