
from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.api import deps
from app.models.user import User
from app.schemas import user as user_schemas

router = APIRouter()

@router.get("/me", response_model=user_schemas.User)
async def read_user_me(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user.
    """
    return current_user

@router.put("/me", response_model=user_schemas.User)
async def update_user_me(
    *,
    db: AsyncSession = Depends(deps.get_db),
    user_in: user_schemas.UserUpdate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Update own user.
    """
    # Simply update fields
    if user_in.nickname is not None:
        current_user.nickname = user_in.nickname
    if user_in.avatar is not None:
        current_user.avatar = user_in.avatar
    if user_in.bio is not None:
        current_user.bio = user_in.bio
    if user_in.identities is not None:
        current_user.identities = user_in.identities
    if user_in.social_links is not None:
        current_user.social_links = user_in.social_links
    
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user

from typing import List
from app.schemas import activity as activity_schemas
from app.models.activity import Activity
from sqlalchemy import select

@router.get("/me/activities", response_model=List[activity_schemas.Activity])
async def read_user_activities(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Get current user's activities (created by user).
    """
    query = select(Activity).where(Activity.creator_id == current_user.id).offset(skip).limit(limit)
    result = await db.execute(query)
    activities = result.scalars().all()
    return activities

from fastapi import File, UploadFile
import os
import shutil
import time

@router.post("/upload/avatar", response_model=Any)
async def upload_avatar(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Upload avatar file.
    """
    # Define upload path
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    upload_dir = os.path.join(base_dir, "static", "uploads", "avatars")
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate filename
    timestamp = int(time.time())
    ext = os.path.splitext(file.filename)[1]
    filename = f"{current_user.id}_{timestamp}{ext}"
    file_path = os.path.join(upload_dir, filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Construct URL (Hardcoded localhost for dev as per request)
    # In prod, this should use settings.SERVER_HOST or similar
    avatar_url = f"http://localhost:8000/static/uploads/avatars/{filename}"
    
    # Update user avatar
    current_user.avatar = avatar_url
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    
    return {"url": avatar_url}

@router.post("/invite/qrcode", response_model=Any)
async def generate_invite_qrcode(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Generate invite QR code for current user (WeChat Mini Program Code).
    """
    import httpx
    import aiofiles
    from app.core.config import settings
    
    # helper for static dir
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    qr_dir = os.path.join(base_dir, "static", "qr")
    os.makedirs(qr_dir, exist_ok=True)

    # 1. Check if cached QR code exists
    filename = f"invite_{current_user.id}.png"
    file_path = os.path.join(qr_dir, filename)
    qr_url = f"http://localhost:8000/static/qr/{filename}"

    if os.path.exists(file_path):
        # We can verify file size or age here if needed, but for now assume it's valid
        # If user doesn't have a code yet, generate one
        if not current_user.my_invite_code:
            import uuid
            current_user.my_invite_code = str(uuid.uuid4())[:8].upper()
            db.add(current_user)
            await db.commit()
            await db.refresh(current_user)
            
        return {"qrcode_url": qr_url, "code": current_user.my_invite_code}

    # 2. Generate new QR Code via WeChat API
    if not settings.WECHAT_APP_ID or not settings.WECHAT_APP_SECRET:
         raise HTTPException(status_code=500, detail="WeChat configuration missing (AppID or Secret)")

    try:
        async with httpx.AsyncClient() as client:
            # 2.1 Get Access Token
            token_url = f"https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid={settings.WECHAT_APP_ID}&secret={settings.WECHAT_APP_SECRET}"
            token_res = await client.get(token_url)
            token_data = token_res.json()
            
            if "errcode" in token_data and token_data["errcode"] != 0:
                raise HTTPException(status_code=500, detail=f"Failed to get WeChat Token: {token_data.get('errmsg')}")
            
            access_token = token_data["access_token"]

            # 2.2 Get Mini Program Code (Unlimited)
            # Docs: https://developers.weixin.qq.com/miniprogram/dev/OpenApiDoc/qrcode-link/qr-code/getUnlimitedQRCode.html
            wx_code_url = f"https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token={access_token}"
            
            scene_value = f"u={current_user.id}"[:32] # scene max 32 chars
            
            payload = {
                "scene": scene_value,
                "page": "pages/index/index", # 扫码进入的页面
                "check_path": False, # 开发阶段设为False，上线后设为True
                "env_version": "trial", # develop / trial / release
                "width": 430
            }
            
            code_res = await client.post(wx_code_url, json=payload)
            
            if code_res.headers.get("Content-Type", "").startswith("application/json"):
                 # Error happened
                err_data = code_res.json()
                raise HTTPException(status_code=500, detail=f"Failed to generate QR Code: {err_data.get('errmsg')}")

            # 3. Save Image
            async with aiofiles.open(file_path, 'wb') as f:
                await f.write(code_res.content)
            
            # 4. Update User Info
            if not current_user.my_invite_code:
                import uuid
                current_user.my_invite_code = str(uuid.uuid4())[:8].upper()
            
            # Update invite_qrcode field
            # Note: invite_qrcode is JSONB. We create a new dict.
            current_user.invite_qrcode = {
                "url": qr_url, 
                "scene": scene_value,
                "type": "wechat_mini_program"
            }
            
            db.add(current_user)
            await db.commit()
            await db.refresh(current_user)
            
            return {"qrcode_url": qr_url, "code": current_user.my_invite_code}

    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Network error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unknown error: {str(e)}")
