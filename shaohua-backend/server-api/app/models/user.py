
from sqlalchemy import Column, String, Integer, Boolean, DateTime, DECIMAL, ARRAY
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from app.models.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)  # Keep string ID to match existing uniCloud _id or use UUID
    username = Column(String, index=True)
    nickname = Column(String)
    avatar = Column(String)
    role = Column(ARRAY(String))  # Using PostgreSQL ARRAY type
    mobile = Column(String, unique=True, index=True)
    
    # Wechat specific data stored in JSONB to be flexible
    wx_openid = Column(JSONB) 
    
    # Dates
    register_date = Column(DateTime, default=func.now())
    last_login_date = Column(DateTime)
    student_expiry_date = Column(DateTime)
    
    # Relations (IDs)
    guest_id = Column(String)
    inviter_uid = Column(ARRAY(String))  # List of inviter IDs
    
    # Economics
    score = Column(Integer, default=0)
    balance = Column(Integer, default=0)  # In cents (分)
    
    # User Types
    type = Column(ARRAY(String)) # user, guest, builder, student, vip
    
    # Other JSON fields
    invite_qrcode = Column(JSONB)
    my_invite_code = Column(String)
    payment_qrcode = Column(String)
    
    # Profile fields
    bio = Column(String)
    identities = Column(ARRAY(String))
    social_links = Column(JSONB)
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
