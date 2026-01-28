import json
import asyncio
import os
import sys

# Add the server-api directory to sys.path
backend_dir = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/server-api"
sys.path.append(backend_dir)

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.models.base import Base
from app.models.guest import Guest
from app.models.user import User # Import other models to ensure they are registered
from app.models.activity import Activity
from app.models.product import Product
from app.models.order import Order

json_path = "/Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/嘉宾资料/guests_data.json"

async def seed():
    engine = create_async_engine(settings.SQLALCHEMY_DATABASE_URI)
    
    # Create tables
    async with engine.begin() as conn:
        # Caution: This will create all tables defined in Base
        # In a real migration environment, we'd use alembic
        await conn.run_sync(Base.metadata.create_all)

    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )

    if not os.path.exists(json_path):
        print(f"Error: {json_path} not found")
        return

    with open(json_path, 'r', encoding='utf-8') as f:
        guest_data = json.load(f)

    async with async_session() as session:
        for item in guest_data:
            # Check if guest already exists by name
            from sqlalchemy.future import select
            q = select(Guest).where(Guest.name == item['name'])
            result = await session.execute(q)
            existing_guest = result.scalars().first()
            
            if not existing_guest:
                guest = Guest(
                    name=item['name'],
                    title=item.get('title'),
                    bio=item.get('bio'),
                    avatar=item.get('avatar'),
                    source_image=item.get('source_image')
                )
                session.add(guest)
                print(f"Adding guest: {item['name']}")
            else:
                print(f"Guest already exists: {item['name']}")
        
        await session.commit()
    
    print("Seeding completed.")

if __name__ == "__main__":
    asyncio.run(seed())
