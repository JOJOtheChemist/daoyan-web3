
# WeChat Login Implementation Plan

## Goal
Implement WeChat Login (`code2session`) for the FastAPI backend, enabling users to log in via WeChat Mini Program.

## User Review Required
> [!IMPORTANT]
> **Database Schema Difference**: 
> The reference project `sureai保险` uses separate columns `wechat_openid` (String) and `wechat_unionid`.
> 
> **Our Approach**: We are using `wx_openid = Column(JSONB)`.
> **Reason**: The original `uni-id` data structure stores multiple OpenIDs (e.g., `{"mp-weixin": "...", "app-plus": "..."}`) in a single object. Using `JSONB` allows us to migrate this data appropriately without data loss and supports multiple platforms.

## Proposed Changes

### [Server API]
#### [MODIFY] [user_service.py](file:///Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/server-api/app/services/user_service.py)
- Implement `authenticate_wechat` function.
- Integrate `wechatpy.WeChatClient` to exchange `code` for `openid` & `session_key`.
- Logic: Find user by `wx_openid->>'mp-weixin'`. If not found, create new user.

#### [MODIFY] [auth.py](file:///Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/server-api/app/api/v1/auth.py)
- Update validation and error handling for `login_wechat`.

#### [New] [config.py](file:///Users/yeya/Documents/HBuilderProjects/少华-道衍web3/shaohua-backend/server-api/app/core/config.py)
- Add `WECHAT_APP_ID` and `WECHAT_APP_SECRET` to settings.

## Verification Plan

### Manual Verification
1.  **Mock Test**: Since we cannot easily invoke real WeChat APIs without a valid frontend `code`, we will verify the *logic flow* by mocking the `WeChatClient.code_to_session` response in a test script.
2.  **Endpoint Test**: POST `/api/v1/auth/login/wechat` with a dummy code (if mocking is active) or a real code provided by the user (if possible).
