
from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from sqlalchemy.sql import func
from app.models.base import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False) # Owner
    creator_id = Column(String, ForeignKey("users.id")) # Submitter
    
    name = Column(String, nullable=False)
    description = Column(String)
    more_description = Column(String)
    introduction = Column(String)
    
    cover_image = Column(String)
    logo_image = Column(String)
    
    tags = Column(ARRAY(String))
    price = Column(Integer, default=0)
    
    rating = Column(String)
    is_highlight = Column(Boolean, default=False)
    order = Column(Integer, default=0)
    status = Column(Integer, default=0) # 0=pending, 1=published, 2=rejected
    
    bp_file_url = Column(String)
    bp_file_name = Column(String)
    
    view_count = Column(Integer, default=0)
    review_stats = Column(JSONB) # {count, avg_score}
    
    features = Column(JSONB)
    founders = Column(ARRAY(String))
    stats = Column(JSONB)
    links = Column(JSONB)
    
    created_at = Column(DateTime, default=func.now())
