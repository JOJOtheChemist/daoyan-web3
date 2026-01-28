from typing import Optional, List, Dict, Any, Union
from pydantic import BaseModel
from datetime import datetime

# Shared properties
class ActivityBase(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    cover_image: Optional[str] = None
    images: Optional[List[str]] = []
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    location: Optional[Dict[str, Any]] = None
    price: Optional[int] = 0
    currency: Optional[str] = "CNY"
    tags: Optional[List[str]] = []
    type: Optional[str] = "offline"
    status: Optional[int] = 0

class ActivityCreate(ActivityBase):
    title: str
    start_date: datetime

class ActivityUpdate(ActivityBase):
    pass

class ActivityInDBBase(ActivityBase):
    id: Optional[str] = None
    creator_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class Activity(ActivityInDBBase):
    pass
