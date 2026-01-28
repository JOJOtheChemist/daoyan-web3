
# Task Checklist

- [ ] Connect Frontend to FastAPI
    - [x] Locate `index.vue` and analyze `loginByWeixin` call <!-- id: 0 -->
    - [x] Replace `uniCloud` call with `uni.request` (POST /login/wechat) <!-- id: 1 -->
    - [x] Configure `manifest.json` or `config.js` for API Base URL <!-- id: 2 -->
- [ ] Implement Backend Authentication
    - [x] Update `app/core/config.py` with WeChat Secrets <!-- id: 3 -->
    - [x] Implement `user_service.authenticate_wechat` using `wechatpy` <!-- id: 4 -->
    - [x] Implement User Creation/Retrieval logic <!-- id: 5 -->
- [ ] Verify Login Flow
    - [ ] Verify frontend receives token <!-- id: 6 -->
    - [ ] Verify user is created in PostgreSQL <!-- id: 7 -->
