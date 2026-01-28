
from fastapi import APIRouter

api_router = APIRouter()


from app.api.v1 import auth, users, orders, guests

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])
api_router.include_router(guests.router, prefix="/guests", tags=["guests"])
