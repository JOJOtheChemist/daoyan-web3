module.exports = {
    /**
     * 获取活动列表（分页）
     * @param {String} tag - 筛选标签
     * @param {Number} page - 页码
     * @param {Number} pageSize - 每页数量
     */
    async getActivityList({ tag = '', page = 1, pageSize = 10, filter = 'all' } = {}) {
        const db = uniCloud.database()
        const _ = db.command
        const now = Date.now()

        let baseWhere = {} // Removed status check

        if (tag) {
            baseWhere.tags = tag
        }

        // Active Condition: end_date > now OR end_date is null/empty
        const activeQuery = db.command.and([
            { ...baseWhere },
            db.command.or([
                { end_date: _.gt(now) },
                { end_date: _.eq(null) },
                { end_date: _.eq("") }
            ])
        ])

        // Past Condition: end_date <= now
        const pastWhere = { ...baseWhere, end_date: _.lte(now) }

        // ---------------------------------------------------------
        // MODE 1: 'active' (For Upcoming Tab)
        // ---------------------------------------------------------
        if (filter === 'active') {
            const result = await db.collection('activities')
                .where(activeQuery)
                .orderBy('start_date', 'asc') // Soonest first
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .get()

            const totalRes = await db.collection('activities').where(activeQuery).count()

            return {
                code: 0,
                debug_time: new Date().toISOString(),
                data: {
                    list: result.data,
                    total: totalRes.total,
                    page,
                    pageSize
                }
            }
        }

        // ---------------------------------------------------------
        // MODE 2: 'past' (For Ended Tab)
        // ---------------------------------------------------------
        if (filter === 'past') {
            const result = await db.collection('activities')
                .where(pastWhere)
                .orderBy('end_date', 'desc') // Recent past first
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .get()

            const totalRes = await db.collection('activities').where(pastWhere).count()

            return {
                code: 0,
                debug_time: new Date().toISOString(),
                data: {
                    list: result.data,
                    total: totalRes.total,
                    page,
                    pageSize
                }
            }
        }

        // ---------------------------------------------------------
        // MODE 3: 'all' (Default / Home Mixed)
        // ---------------------------------------------------------
        const countActive = await db.collection('activities')
            .where(activeQuery)
            .count()
        const activeTotal = countActive.total

        const countPast = await db.collection('activities')
            .where(pastWhere)
            .count()
        const pastTotal = countPast.total

        const total = activeTotal + pastTotal
        let list = []

        const offset = (page - 1) * pageSize

        // 分段获取逻辑 (Active First)
        if (offset < activeTotal) {
            const activeNeed = Math.min(pageSize, activeTotal - offset)

            const activeRes = await db.collection('activities')
                .where(activeQuery)
                .orderBy('start_date', 'asc')
                .skip(offset)
                .limit(activeNeed)
                .get()

            list = list.concat(activeRes.data)

            if (activeRes.data.length < pageSize && (activeTotal + pastTotal) > (offset + activeRes.data.length)) {
                const remaining = pageSize - activeRes.data.length
                const pastRes = await db.collection('activities')
                    .where(pastWhere)
                    .orderBy('start_date', 'desc')
                    .skip(0)
                    .limit(remaining)
                    .get()
                list = list.concat(pastRes.data)
            }
        } else {
            const pastOffset = offset - activeTotal
            const pastRes = await db.collection('activities')
                .where(pastWhere)
                .orderBy('start_date', 'desc')
                .skip(pastOffset)
                .limit(pageSize)
                .get()
            list = list.concat(pastRes.data)
        }

        return {
            code: 0,
            debug_time: new Date().toISOString(),
            data: {
                list,
                total,
                page,
                pageSize
            }
        }
    },

    async getActivityDetail({ id }) {
        if (!id) {
            return {
                code: -1,
                message: '活动ID不能为空'
            }
        }

        const db = uniCloud.database()
        try {
            // 使用 doc().get() 获取主键及其内容
            const actRes = await db.collection('activities').doc(id).get()

            if (!actRes.data || actRes.data.length === 0) {
                return {
                    code: -1,
                    message: `活动不存在 (ID: ${id})`
                }
            }

            const activity = actRes.data[0];

            // 如果有嘉宾ID列表，获取嘉宾详情
            if (activity.speakers && activity.speakers.length > 0) {
                try {
                    const guestRes = await db.collection('guest_profiles')
                        .where({
                            _id: db.command.in(activity.speakers)
                        })
                        .get()
                    activity.speaker_details = guestRes.data || [];
                } catch (guestErr) {
                    console.error('Fetch speakers error:', guestErr);
                    activity.speaker_details = [];
                }
            }

            // 获取动态报名统计
            try {
                // Use module.exports instead of 'this' to avoid context issues in Cloud Objects/Functions
                const statsRes = await module.exports.getActivityRegistrationStats({ id });
                if (statsRes.code === 0) {
                    activity.registration_stats = statsRes.data;
                }
            } catch (statsErr) {
                console.error('[activity] Fetch dynamic stats error:', statsErr);
            }

            // 获取浏览量统计
            try {
                const viewStatsRes = await db.collection('activity_stats')
                    .where({ activity_id: id })
                    .get()

                if (viewStatsRes.data && viewStatsRes.data.length > 0) {
                    activity.total_views = viewStatsRes.data[0].total_views || 0
                    activity.share_views = viewStatsRes.data[0].share_views || 0
                } else {
                    activity.total_views = 0
                    activity.share_views = 0
                }
            } catch (viewStatsErr) {
                console.error('Fetch view stats error:', viewStatsErr)
                activity.total_views = 0
                activity.share_views = 0
            }

            // 获取用户在该活动的报名状态
            activity.is_registered = false
            try {
                // 优先使用 _before 钩子设置的 uid
                let uid = this.uid || (this.auth ? this.auth.uid : null)

                if (!uid) {
                    const token = this.getUniIdToken()
                    uid = extractUid(token)
                }
                console.log('[activity] Extracted UID for registration check:', uid)

                if (uid) {
                    const regCheck = await db.collection('registrations')
                        .where({
                            activity_id: String(id), // 强制 string 匹配
                            user_id: uid,
                            status: 1
                        })
                        .count()
                    activity.is_registered = regCheck.total > 0
                    console.log(`[activity] Check Register for uid ${uid}: ${activity.is_registered}`)
                } else {
                    console.log('[activity] No UID found, user likely not logged in')
                }
            } catch (regErr) {
                console.error('Check registration error:', regErr)
            }

            return {
                code: 0,
                data: activity
            }
        } catch (e) {
            console.error('getActivityDetail Error:', e);
            return {
                code: -1,
                message: '查询详情异常: ' + e.message
            }
        }
    },

    /**
     * 获取活动的动态报名统计
     * @param {String} id - 活动ID
     */
    async getActivityRegistrationStats({ id }) {
        if (!id) return { code: -1, message: 'ID missing' };
        const db = uniCloud.database();
        const _ = db.command;

        try {
            // 1. 获取基础活动信息 (获取总名额和嘉宾)
            const actRes = await db.collection('activities').doc(id).get();
            if (!actRes.data || actRes.data.length === 0) return { code: -1, message: 'Activity not found' };
            const activity = actRes.data[0];

            // 2. 获取所有有效报名记录并去重 (防止同一用户多次记录导致计数错误)
            const regRes = await db.collection('registrations')
                .where({ activity_id: id, status: 1 })
                .get();

            // 使用 Map 去重，保留最新的报名记录
            const uniqueRegMap = new Map();
            (regRes.data || []).forEach(r => {
                uniqueRegMap.set(r.user_id, r);
            });
            const registrations = Array.from(uniqueRegMap.values());

            // 3. 获取所有嘉宾信息
            let speakers = [];
            if (activity.speakers && activity.speakers.length > 0) {
                const guestRes = await db.collection('guest_profiles')
                    .where({ _id: _.in(activity.speakers) })
                    .get();
                speakers = guestRes.data || [];
            }

            // 4. 汇总统计
            // 准确计数：去重后的报名人数 + 嘉宾人数
            // 不再盲目使用 Math.max 信任可能过时的统计表，而是优先信任实时去重后的 liveCount
            const liveCount = registrations.length + speakers.length;
            let currentCount = liveCount;

            try {
                const statsRec = await db.collection('activity_stats').where({ activity_id: id }).get();
                if (statsRec.data && statsRec.data.length > 0) {
                    const tableCount = statsRec.data[0].total_registrations || 0;
                    // 如果表里统计的数值远大于实时（例如运营灌水），则以表为准；否则以实时为准
                    if (tableCount > liveCount + 5) {
                        currentCount = tableCount;
                    }
                }
            } catch (e) {
                console.error('[activity] stats table fetch error:', e);
            }

            const totalCount = (activity.registration_stats && activity.registration_stats.total) ||
                activity.total_slots || 100;

            // 汇总身份占比
            const identityCounts = {
                '投资人': 0,
                '创业者': 0,
                '行业专家': 0,
                '运营者': 0,
                '开发者': 0,
                '自媒体': 0,
                '设计师': 0,
                '产品经理': 0,
                '学生': 0
            };

            // 统计报名者的身份 (获取用户资料中的全部标签以实现“全”统计)
            const registeredUids = registrations.map(r => r.user_id);
            let userMap = {};
            if (registeredUids.length > 0) {
                const usersRes = await db.collection('uni-id-users')
                    .where({ _id: _.in(registeredUids) })
                    .field({ identities: 1, identity: 1 })
                    .get();
                usersRes.data.forEach(u => userMap[u._id] = u);
            }

            registrations.forEach(r => {
                const u = userMap[r.user_id];
                let allIdens = [];
                if (r && r.identity) allIdens.push(r.identity);
                if (u && Array.isArray(u.identities)) allIdens.push(...u.identities);
                if (u && u.identity) allIdens.push(u.identity);

                // 去重并统计每个匹配的分类
                const uniqueIdens = [...new Set(allIdens.map(i => String(i).trim()))];
                uniqueIdens.forEach(iden => {
                    if (iden !== '主持人' && identityCounts[iden] !== undefined) {
                        identityCounts[iden]++;
                    }
                });
            });

            // 统计嘉宾的身份
            speakers.forEach(s => {
                if (s) {
                    const idens = s.identities || ['行业专家'];
                    const uniqueIdens = [...new Set((Array.isArray(idens) ? idens : [idens]).map(i => String(i).trim()))];
                    uniqueIdens.forEach(iden => {
                        if (iden !== '主持人' && identityCounts[iden] !== undefined) {
                            identityCounts[iden]++;
                        }
                    });
                }
            });

            // 转换为前端需要的 ratios 格式
            // 扩展颜色映射以覆盖更多身份
            const colorMap = {
                '投资人': '#F9C830', // Lime Green
                '创业者': '#3A41C6', // Deep Blue
                '行业专家': '#6C5DD3', // Purple
                '运营者': '#FF6B6B', // Soft Red
                '开发者': '#2D9CDB', // Blue
                '自媒体': '#F2994A', // Orange
                '设计师': '#4ADE80', // Green
                '产品经理': '#FF9F43',
                '学生': '#54A0FF',
                '其他': '#A4B0BE'
            };

            // 动态分配颜色给未知身份
            const defaultColors = ['#FECA57', '#FF9FF3', '#48DBFB', '#1DD1A1', '#5F27CD'];

            // Calculate valid total for percentages (excluding Hosts)
            let validIdentitySum = 0;
            Object.keys(identityCounts).forEach(k => validIdentitySum += identityCounts[k]);

            const divisor = validIdentitySum || 1;
            const ratios = Object.keys(identityCounts).map((label, index) => {
                let color = colorMap[label];
                if (!color) {
                    color = defaultColors[index % defaultColors.length];
                }

                return {
                    label,
                    value: Math.round((identityCounts[label] / divisor) * 100) || 0,
                    color: color
                }
            });

            // 5. 获取最近报名的4位用户头像 (使用去重后的数据防止头像重复)
            // 策略：合并嘉宾和最近报名者，优先展示嘉宾
            let recentParticipants = [];
            try {
                // a. 添加嘉宾到列表
                let guestProfiles = speakers.map(s => {
                    let avatar = s.avatar;
                    const gid = String(s._id);
                    if (!avatar || typeof avatar !== 'string' || avatar.length < 3) {
                        avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + gid;
                    }
                    return { _id: gid, avatar: avatar };
                });

                // b. 获取最近报名者
                const latestRegs = registrations.slice(0, 10); // 获取多一点以防去重后不够
                const rawIds = latestRegs.map(r => r.user_id);

                if (rawIds.length > 0) {
                    // 同时查询用户表和嘉宾表，因为 ID 可能是 UID 也可能是 GuestID
                    const [usersRes, guestsRes] = await Promise.all([
                        db.collection('uni-id-users').where({ _id: _.in(rawIds) }).field({ avatar: 1, guest_id: 1 }).get(),
                        db.collection('guest_profiles').where({ _id: _.in(rawIds) }).field({ avatar: 1 }).get()
                    ]);

                    const userMap = {};
                    usersRes.data.forEach(u => userMap[u._id] = u);

                    const guestMap = {};
                    guestsRes.data.forEach(g => guestMap[g._id] = g);

                    // 如果用户有关联嘉宾，也要查关联嘉宾的头像
                    const linkedGuestIds = usersRes.data.map(u => u.guest_id).filter(id => id && !guestMap[id]);
                    if (linkedGuestIds.length > 0) {
                        const linkedGuestsRes = await db.collection('guest_profiles').where({ _id: _.in(linkedGuestIds) }).field({ avatar: 1 }).get();
                        linkedGuestsRes.data.forEach(g => guestMap[g._id] = g);
                    }

                    const regParticipants = rawIds.map(id => {
                        const u = userMap[id];
                        const g = guestMap[id] || (u && u.guest_id ? guestMap[u.guest_id] : null);

                        let avatar = (g && g.avatar) ? g.avatar : ((u && u.avatar) ? u.avatar : '');
                        if (!avatar || typeof avatar !== 'string' || avatar.length < 3) {
                            avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + String(id);
                        }

                        return {
                            _id: String((u && u.guest_id) ? u.guest_id : (g ? g._id : id)),
                            avatar: avatar
                        };
                    });

                    // 合并并去重
                    const seen = new Set(guestProfiles.map(p => p._id));
                    recentParticipants = [...guestProfiles];
                    regParticipants.forEach(p => {
                        if (!seen.has(p._id)) {
                            recentParticipants.push(p);
                            seen.add(p._id);
                        }
                    });
                } else {
                    recentParticipants = guestProfiles;
                }

                // 限制展示数量为 4 个
                recentParticipants = recentParticipants.slice(0, 4);

            } catch (e) {
                console.error('[activity] Fetch recent avatars error:', e);
            }

            return {
                code: 0,
                data: {
                    current: currentCount,
                    total: totalCount,
                    ratios: ratios.sort((a, b) => b.value - a.value),
                    recent_participants: recentParticipants
                }
            };
        } catch (e) {
            console.error('getActivityRegistrationStats Error:', e);
            return { code: -1, message: '统计异常: ' + e.message };
        }
    },

    /**
     * Resolve short code to params
     * @param {String} code - Short code
     */
    async resolveShareCode({ code }) {
        if (!code) return { code: -1, message: 'Code required' };

        const db = uniCloud.database();
        try {
            const res = await db.collection('share_codes').doc(code).get();
            if (res.data && res.data.length > 0) {
                return { code: 0, data: res.data[0].params };
            } else {
                return { code: -1, message: 'Invalid code' };
            }
        } catch (e) {
            console.error('Resolve code error:', e);
            return { code: -1, message: 'Resolve error' };
        }
    },

    /**
     * Generate Exclusive Invitation QR Code
     * @param {String} activityId
     * @param {String} referrerId
     */
    async getShareQrcode({ activityId, referrerId }) {
        if (!activityId) return { code: -1, message: 'ID required' };

        const db = uniCloud.database();
        const collection = db.collection('share_codes');

        try {
            // 1. Generate or Retrieve Short Code
            // Helper to generate random string
            function generateShortCode() {
                const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
                let res = '';
                for (let i = 0; i < 6; i++) {
                    res += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                return res;
            }

            let shortCode = generateShortCode();

            // In a production environment, we should check for collisions here.
            // For now, we assume 62^6 is large enough.

            await collection.doc(shortCode).set({
                params: { activityId, referrerId },
                created_at: Date.now()
            });

            // 2. Call WeChat API
            const scene = `s=${shortCode}`; // e.g. s=AbCd12 (8 chars)

            const APPID = 'wx57bdd59a7a3a3e9f';
            const SECRET = 'de106a6f68e226e62d2271ed0b655b18';

            const tokenRes = await uniCloud.httpclient.request(
                `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${SECRET}`,
                { method: 'GET', dataType: 'json' }
            );

            if (!tokenRes.data.access_token) {
                throw new Error('Get access token failed');
            }

            const accessToken = tokenRes.data.access_token;

            const codeRes = await uniCloud.httpclient.request(
                `https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${accessToken}`,
                {
                    method: 'POST',
                    dataType: 'arraybuffer',
                    headers: { 'Content-Type': 'application/json' },
                    data: {
                        scene: scene,
                        page: 'pages/activity-detail/activity-detail',
                        width: 430,
                        check_path: false,
                        env_version: 'trial' // Use 'trial' for testing
                    }
                }
            );

            if (codeRes.data.byteLength < 1000) {
                const errText = Buffer.from(codeRes.data).toString();
                console.error('WeChat QR Error:', errText);
                throw new Error('WeChat generation failed: ' + errText);
            }

            // 3. Upload to Cloud Storage
            const timestamp = Date.now();
            const fileName = `activity-share/${activityId}-${shortCode}.png`;
            const uploadRes = await uniCloud.uploadFile({
                cloudPath: fileName,
                fileContent: Buffer.from(codeRes.data)
            });

            return {
                code: 0,
                data: {
                    qrcode_url: uploadRes.fileID,
                    short_code: shortCode
                }
            };

        } catch (e) {
            console.error('getShareQrcode Error:', e);
            return { code: -1, message: 'Generate failed: ' + e.message };
        }
    },

    /**
     * 获取活动的所有报名参与者 (兼容 EcosystemGuestList 格式)
     * @param {String} id - 活动ID
     * @param {Number} page
     * @param {Number} pageSize
     */
    async getActivityParticipants({ id, page = 1, pageSize = 50 }) {
        if (!id) return { code: -1, message: 'ID required' };
        const db = uniCloud.database();
        const _ = db.command;

        try {
            // 1. 获取活动详情，拿到配置的嘉宾(speakers)名单
            const activityRes = await db.collection('activities').doc(id).get();
            if (!activityRes.data || activityRes.data.length === 0) {
                return { code: -1, message: '活动不存在' };
            }
            const activity = activityRes.data[0];
            const speakerIds = activity.speakers || [];

            // 2. 获取有效报名记录
            const regRes = await db.collection('registrations')
                .where({ activity_id: id, status: 1 })
                .orderBy('created_at', 'desc')
                .get();

            const registeredUids = regRes.data.map(r => r.user_id);
            const regIdentityMap = {};
            regRes.data.forEach(r => {
                if (r.user_id && r.identity) regIdentityMap[r.user_id] = r.identity;
            });

            // 3. 聚合嘉宾 (优先展示)
            let guestProfiles = [];
            if (speakerIds.length > 0) {
                const guestsRes = await db.collection('guest_profiles')
                    .where({ _id: _.in(speakerIds) })
                    .get();

                guestProfiles = guestsRes.data.map(g => {
                    let avatar = g.avatar;
                    const gid = String(g._id);
                    // 仅当头像完全为空或极短时才使用生成头像，避免误伤云存储路径
                    if (!avatar || typeof avatar !== 'string' || avatar.length < 3) {
                        avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + gid;
                    }
                    return {
                        _id: gid,
                        name: g.name || '特邀嘉宾',
                        avatar: avatar,
                        title: g.title || '特邀嘉宾',
                        bio: (g.bio && g.bio.trim()) || (g.title && g.title.trim()) || '特邀分享嘉宾',
                        identities: Array.isArray(g.identities) ? g.identities : [],
                        isGuest: true
                    };
                });
            }

            // b. 普通参与者列表 (排除已在嘉宾名单中的用户)
            let userParticipants = [];
            if (registeredUids.length > 0) {
                const usersRes = await db.collection('uni-id-users')
                    .where({ _id: _.in(registeredUids) })
                    .field({ nickname: 1, avatar: 1, role: 1, identities: 1, identity: 1, guest_id: 1, title: 1, bio: 1 })
                    .get();

                // 找出没有在正式嘉宾名单里的普通用户 (通过 guest_id 关联判断)
                const normalUsers = usersRes.data.filter(u => !u.guest_id || !speakerIds.includes(u.guest_id));

                // 获取普通用户的嘉宾资料（如果有）来展示更专业的头像
                const normalGuestIds = normalUsers.map(u => u.guest_id).filter(id => id);
                let normalGuestMap = {};
                if (normalGuestIds.length > 0) {
                    const guestsRes = await db.collection('guest_profiles')
                        .where({ _id: _.in(normalGuestIds) })
                        .field({ avatar: 1 })
                        .get();
                    guestsRes.data.forEach(g => normalGuestMap[g._id] = g);
                }

                userParticipants = normalUsers.map(u => {
                    const signupIdentity = regIdentityMap[u._id];
                    // 获取基础身份数组
                    let baseIdentities = Array.isArray(u.identities) ? u.identities.map(i => i.trim()) : [];
                    if (baseIdentities.length === 0 && u.identity && String(u.identity).trim()) {
                        baseIdentities = [u.identity.trim()];
                    }

                    // 身份优先级：将报名表填写的身份置于首位作为 Badge，后续保留个人资料中的全部标签
                    let identities = [];
                    if (signupIdentity && String(signupIdentity).trim()) {
                        const sId = signupIdentity.trim();
                        identities = [sId, ...baseIdentities.filter(id => id !== sId)];
                    } else {
                        identities = baseIdentities;
                    }

                    // 确保 Title 绝对不为空
                    const displayTitle = (identities[0] && String(identities[0]).trim().length > 0)
                        ? identities[0]
                        : (u.role && u.role.includes('admin') ? '项目发起人' : '道衍Web3成员');

                    const g = u.guest_id ? normalGuestMap[u.guest_id] : null;
                    let avatar = (g && g.avatar) ? g.avatar : u.avatar;
                    const uidStr = String(u._id || 'user');
                    // 仅当图像完全为空或极短时才使用生成头像
                    if (!avatar || typeof avatar !== 'string' || avatar.length < 3) {
                        avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + uidStr;
                    }

                    return {
                        _id: String(u.guest_id || u._id),
                        name: u.nickname || '社区成员',
                        avatar: avatar,
                        title: displayTitle,
                        bio: (u.bio && u.bio.trim()) || (u.title && u.title.trim()) || '探索科技与创新的未来 ✨',
                        identities: identities,
                        isGuest: false
                    };
                });
            }

            // 4. 合并列表 (嘉宾在前)
            const fullList = [...guestProfiles, ...userParticipants];

            // 5. 分页截断
            const start = (page - 1) * pageSize;
            const paginatedList = fullList.slice(start, start + pageSize);

            return {
                code: 0,
                data: {
                    list: paginatedList,
                    hasMore: fullList.length > start + pageSize
                }
            };
        } catch (e) {
            console.error('[activity] getActivityParticipants error:', e);
            return { code: -1, message: '获取参与者列表失败: ' + e.message };
        }
    }
}

/**
 * 从 Token 中提取用户ID (与 order-center 保持一致)
 */
function extractUid(rawToken) {
    if (!rawToken) return null

    // 1. 如果 rawToken 是对象 (Cloud Object 自动解析)
    if (typeof rawToken === 'object') {
        if (rawToken.uid) return String(rawToken.uid)
        if (rawToken._id) return String(rawToken._id)
    }

    // 2. 如果 rawToken 是字符串 (JWT)
    if (typeof rawToken === 'string' && rawToken.length > 0) {
        // 兜底尝试手动解 payload 段 (JWT: header.payload.signature)
        try {
            const parts = rawToken.split('.')
            if (parts.length === 3) {
                const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'))
                if (payload.uid) return String(payload.uid)
            }
        } catch (e) {
            console.error('[activity] JWT manual parse failed:', e)
        }

        // 兜底尝试整串 base64 解码 (兼容老版本或透传)
        try {
            const decodedStr = Buffer.from(rawToken, 'base64').toString('utf-8')
            const decodedObj = JSON.parse(decodedStr)
            if (decodedObj.uid) return String(decodedObj.uid)
        } catch (e) {
            console.error('[activity] Base64 whole parse failed:', e)
        }
    }

    console.error('[activity] Failed to extract UID from token')
    return null
}

