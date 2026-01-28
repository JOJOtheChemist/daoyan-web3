
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr
from datetime import datetime

# Shared properties
class UserBase(BaseModel):
    username: Optional[str] = None
    nickname: Optional[str] = None
    mobile: Optional[str] = None
    avatar: Optional[str] = None
    type: Optional[List[str]] = []
    bio: Optional[str] = None
    identities: Optional[List[str]] = []
    social_links: Optional[List[Dict[str, Any]]] = []

# Properties to receive via API on creation
class UserCreate(UserBase):
    password: Optional[str] = None
    wx_code: Optional[str] = None # For Wechat Login

# Properties to receive via API on update
class UserUpdate(UserBase):
    password: Optional[str] = None

class UserInDBBase(UserBase):
    id: Optional[str] = None
    score: int = 0
    balance: int = 0
    role: List[str] = []
    
    class Config:
        from_attributes = True

# Additional properties to return via API
class User(UserInDBBase):
    pass

class UserInDB(UserInDBBase):
    hashed_password: str
