
from sqlalchemy import Column, String, Integer, Boolean, DateTime, Float, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from sqlalchemy.sql import func
from app.models.base import Base

class Activity(Base):
    __tablename__ = "activities"

    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    description = Column(String)
    cover_image = Column(String)
    images = Column(ARRAY(String))
    
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime)
    
    # Location stored as JSONB to keep structure {name, address, lat, lng}
    location = Column(JSONB) 
    
    price = Column(Integer, default=0)
    currency = Column(String, default="CNY")
    
    tags = Column(ARRAY(String))
    status = Column(Integer, default=0) # 0=draft, 1=active, 2=sold_out, 3=ended
    type = Column(String, default="offline") # offline, online
    
    creator_id = Column(String, ForeignKey("users.id"))
    
    # Complex nested arrays from schema (agenda, registration_stats, ticket_types) map well to JSONB
    agenda = Column(JSONB) 
    registration_stats = Column(JSONB)
    ticket_types = Column(JSONB)
    
    speakers = Column(ARRAY(String)) # IDs of speakers
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
