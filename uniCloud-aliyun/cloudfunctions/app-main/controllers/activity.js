module.exports = {
    /**
     * 获取活动列表（分页）
     * @param {String} tag - 筛选标签
     * @param {Number} page - 页码
     * @param {Number} pageSize - 每页数量
     */
    async getActivityList({ tag = '', page = 1, pageSize = 10 } = {}) {
        const db = uniCloud.database()
        const _ = db.command

        let whereCondition = {
            status: _.in([1, 2, 3]) // 排除草稿
        }

        if (tag) {
            whereCondition.tags = tag
        }

        const result = await db.collection('activities')
            .where(whereCondition)
            .orderBy('start_date', 'desc')
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .get()

        const total = await db.collection('activities')
            .where(whereCondition)
            .count()

        return {
            code: 0,
            data: {
                list: result.data,
                total: total.total,
                page,
                pageSize
            }
        }
    },

    /**
     * 获取活动详情
     * @param {String} id - 活动ID
     */
    async getActivityDetail({ id }) {
        console.log('--- getActivityDetail Start ---');
        console.log('Input ID:', id);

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

            console.log('Query Result count:', actRes.data ? actRes.data.length : 0);

            if (!actRes.data || actRes.data.length === 0) {
                // 尝试模糊匹配或检查是否存在该 ID
                console.error(`Activity not found for ID: ${id}`);
                return {
                    code: -1,
                    message: `活动不存在 (ID: ${id})`
                }
            }

            const activity = actRes.data[0];
            console.log('Fetched Activity Title:', activity.title);

            // 如果有嘉宾ID列表，获取嘉宾详情
            if (activity.speakers && activity.speakers.length > 0) {
                try {
                    const guestRes = await db.collection('guest_profiles')
                        .where({
                            _id: db.command.in(activity.speakers)
                        })
                        .get()
                    activity.speaker_details = guestRes.data || [];
                    console.log(`Fetched ${activity.speaker_details.length} speakers`);
                } catch (guestErr) {
                    console.error('Fetch speakers error:', guestErr);
                    activity.speaker_details = [];
                }
            }

            // 获取动态报名统计
            try {
                const statsRes = await this.getActivityRegistrationStats({ id });
                if (statsRes.code === 0) {
                    activity.registration_stats = statsRes.data;
                }
            } catch (statsErr) {
                console.error('Fetch stats error:', statsErr);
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

            // 2. 获取所有有效报名记录
            const regRes = await db.collection('registrations')
                .where({ activity_id: id, status: 1 })
                .get();
            const registrations = regRes.data || [];

            // 3. 获取所有嘉宾信息
            let speakers = [];
            if (activity.speakers && activity.speakers.length > 0) {
                const guestRes = await db.collection('guest_profiles')
                    .where({ _id: _.in(activity.speakers) })
                    .get();
                speakers = guestRes.data || [];
            }

            // 4. 汇总统计
            // 嘉宾自动算作已报名
            const currentCount = registrations.length + speakers.length;
            const totalCount = (activity.registration_stats && activity.registration_stats.total) || 100;

            // 汇总身份占比
            const identityCounts = {};

            // 统计报名者的身份
            registrations.forEach(r => {
                if (r && r.identity) {
                    const iden = r.identity || '其他';
                    identityCounts[iden] = (identityCounts[iden] || 0) + 1;
                }
            });

            // 统计嘉宾的身份 (嘉宾的 identities 是个数组)
            speakers.forEach(s => {
                if (s) {
                    const idens = s.identities || ['行业专家'];
                    if (Array.isArray(idens)) {
                        idens.forEach(iden => {
                            identityCounts[iden] = (identityCounts[iden] || 0) + 1;
                        });
                    } else {
                        identityCounts[String(idens)] = (identityCounts[String(idens)] || 0) + 1;
                    }
                }
            });

            // 转换为前端需要的 ratios 格式
            const colorMap = {
                '投资人': '#CCFF00',
                '创业者': '#3A41C6',
                '行业专家': '#6C5DD3',
                '运营者': '#FF6B6B',
                '开发者': '#2D9CDB',
                '自媒体': '#F2994A',
                '设计师': '#4ADE80'
            };

            const divisor = currentCount || 1; // 防止除以0
            const ratios = Object.keys(identityCounts).map(label => {
                return {
                    label,
                    value: Math.round((identityCounts[label] / divisor) * 100) || 0,
                    color: colorMap[label] || '#999999'
                }
            });

            return {
                code: 0,
                data: {
                    current: currentCount,
                    total: totalCount,
                    ratios: ratios.sort((a, b) => b.value - a.value)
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
    }
}
