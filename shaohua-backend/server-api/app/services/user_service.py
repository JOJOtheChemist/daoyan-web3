
from typing import Optional
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.core import security
from app.core.config import settings
from wechatpy import WeChatClient
from wechatpy.exceptions import WeChatClientException

async def get_by_username(db: AsyncSession, username: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.username == username))
    return result.scalars().first()

async def get_by_mobile(db: AsyncSession, mobile: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.mobile == mobile))
    return result.scalars().first()

async def authenticate(db: AsyncSession, username: str, password: str) -> Optional[User]:
    user = await get_by_username(db, username)
    if not user:
        return None
    # Assuming we have a password field and logic, unicloud users might not have simple passwords
    # This is a placeholder for username/pwd flow
    # if not security.verify_password(password, user.hashed_password):
    #     return None
    return user

async def authenticate_wechat(db: AsyncSession, code: str) -> Optional[User]:
    # 1. Exchange code for session
    try:
        # Check if settings are configured
        if not settings.WECHAT_APP_SECRET:
             print("Warning: WECHAT_APP_SECRET not set. Using MOCK LOGIN for development.")
             # DEV MODE: Specific user "shao"
             
             # 1. Try to find user "shao"
             result = await db.execute(select(User).where(User.username == "shao"))
             user = result.scalars().first()
             
             if not user:
                 # 2. Create "shao" if not exists
                 from app.core.security import get_password_hash
                 user = User(
                    id="user_shao_id_001",
                    username="shao",
                    nickname="Shao (Dev)",
                    role=["admin", "user"],
                    wx_openid={"mp-weixin": "mock_shao_openid"},
                    score=9999,
                    balance=999900
                 )
                 # Note: If User model has hashed_password field, we set it. 
                 # Based on current model in user.py, we didn't add hashed_password yet (it was mapped from uni-id).
                 # If we added it in a later step we would do: user.hashed_password = get_password_hash("shao123")
                 
                 db.add(user)
                 await db.commit()
                 await db.refresh(user)
                 
             return user
             
        else:
            client = WeChatClient(settings.WECHAT_APP_ID, settings.WECHAT_APP_SECRET)
            data = client.wxa.code_to_session(code)
    except Exception as e:
        print(f"Wechat Auth Error: {e}")
        return None
    
    openid = data.get('openid')
    # unionid = data.get('unionid') # Mini program might not return unionid without binding
    
    if not openid:
        return None

    # 2. Find user by openid (PostgreSQL JSONB query)
    # Using SQL operator ->> to extract text from JSONB
    # We look for {"mp-weixin": openid} pattern to match uni-id structure
    query = select(User).where(User.wx_openid['mp-weixin'].astext == openid)
    result = await db.execute(query)
    user = result.scalars().first()
    
    # 3. If not found, create new user
    if not user:
        new_user_id = str(uuid.uuid4().hex[:16]) # Use simplified UUID or similar logic to UniCloud
        user = User(
            id=new_user_id,
            username=f"wx_{openid[-6:]}", # Generate temp username
            nickname="微信用户",
            wx_openid={"mp-weixin": openid}, # Store in compatible format
            role=["user"]
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
        
    return user
