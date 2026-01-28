
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import Base

class Order(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True)
    
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    # Polymorphic relation (can refer to activity, course, product)
    item_id = Column(String, nullable=False, index=True)
    item_type = Column(String, nullable=False) # activity, course, product
    
    amount = Column(Integer, default=0) # Amount in cents or points
    currency = Column(String, default="CNY") # CNY, POINTS
    
    status = Column(Integer, default=0) # 0=pending, 1=paid, 2=cancelled
    payment_method = Column(String) # wechat, points, free
    transaction_id = Column(String)
    
    created_at = Column(DateTime, default=func.now())
    paid_at = Column(DateTime)
    
    # Relationships can be complex with polymorphic item_id, 
    # for strict sql we might need separate FKs or just keep it logical.
    # user = relationship("User", back_populates="orders")
