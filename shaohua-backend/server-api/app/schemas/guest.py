from typing import Optional
from pydantic import BaseModel

class GuestBase(BaseModel):
    name: str
    title: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None
    source_image: Optional[str] = None

class GuestCreate(GuestBase):
    pass

class GuestUpdate(GuestBase):
    name: Optional[str] = None

class Guest(GuestBase):
    id: int

    class Config:
        from_attributes = True
