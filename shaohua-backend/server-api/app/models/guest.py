from sqlalchemy import Column, Integer, String, Text
from app.models.base import Base

class Guest(Base):
    __tablename__ = "guests"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    title = Column(String(255))
    bio = Column(Text)
    avatar = Column(String(255)) # Store filename or full URL
    source_image = Column(String(255))
