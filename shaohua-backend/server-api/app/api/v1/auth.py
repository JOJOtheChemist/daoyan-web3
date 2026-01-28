
from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from app.api import deps
from app.core import security
from app.schemas import user as user_schemas, token as token_schemas
from app.services import user_service # Need to implement this

router = APIRouter()

@router.post("/login/access-token", response_model=token_schemas.Token)
async def login_access_token(
    db: AsyncSession = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    user = await user_service.authenticate(
        db, username=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token_expires = security.settings.ACCESS_TOKEN_EXPIRE_MINUTES
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=None
        ),
        "token_type": "bearer",
    }

@router.post("/login/wechat", response_model=token_schemas.Token)
async def login_wechat(
    db: AsyncSession = Depends(deps.get_db),
    login_req: token_schemas.WechatLoginRequest = None
) -> Any:
    """
    Wechat Login
    """
    try:
        if not login_req or not login_req.code:
             raise HTTPException(status_code=400, detail="Code is required")
             
        print(f"[Login] Attempting login with code: {login_req.code}")
        user = await user_service.authenticate_wechat(db, code=login_req.code)
        if not user:
             print("[Login] authenticate_wechat returned None")
             raise HTTPException(status_code=400, detail="Wechat login failed")
        
        print(f"[Login] Success user_id={user.id}")
        return {
            "access_token": security.create_access_token(
                user.id
            ),
            "token_type": "bearer",
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    
    return {
        "access_token": security.create_access_token(
            user.id
        ),
        "token_type": "bearer",
    }
