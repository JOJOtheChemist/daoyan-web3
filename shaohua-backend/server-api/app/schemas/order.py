
from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class OrderBase(BaseModel):
    item_id: str
    item_type: str
    amount: int
    currency: str = "CNY"
    payment_method: str = "wechat"

class OrderCreate(OrderBase):
    id: Optional[str] = None # Optional manual ID

class OrderUpdate(OrderBase):
    status: Optional[int] = None

class OrderInDBBase(OrderBase):
    id: str
    user_id: str
    status: int
    created_at: datetime
    paid_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class Order(OrderInDBBase):
    pass
