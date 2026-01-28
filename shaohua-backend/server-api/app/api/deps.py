
from typing import Generator, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from pydantic import ValidationError
from sqlalchemy.orm import Session
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.api import deps
from app.core import security
from app.models.user import User
from app.core.db import get_db

reusable_oauth2 = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login/access-token"
)

async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(reusable_oauth2)
) -> User:
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        token_data = payload.get("sub")
        # In a real app we might use Pydantic schema for TokenData
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
    
    # We assume 'sub' is the user_id
    result = await db.get(User, token_data)
    if not result:
        raise HTTPException(status_code=404, detail="User not found")
    return result

async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    if False: # Check if user is active if we had such field
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user
