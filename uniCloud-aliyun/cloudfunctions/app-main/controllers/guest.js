module.exports = {
    /**
     * 获取嘉宾/专家详情 (兼容普通用户ID)
     * @param {String} id - 嘉宾ID 或 用户ID
     */
    async getGuestProfile({ id }) {
        if (!id) {
            return {
                code: -1,
                message: 'ID不能为空'
            }
        }

        const db = uniCloud.database()
        try {
            // Priority 1: Check guest_profiles (Current Logic)
            let result = await db.collection('guest_profiles')
                .where({
                    _id: id
                })
                .get()

            let guest = null

            if (result.data && result.data.length > 0) {
                // Found in guest_profiles
                guest = result.data[0];

                // [NEW] 尝试获取关联用户的邀请二维码
                // 假设 uni-id-users.guest_id 关联了 guest_profiles._id
                try {
                    const userRes = await db.collection('uni-id-users')
                        .where({
                            guest_id: id
                        })
                        .field({
                            'invite_qrcode': true,
                            '_id': true // Get user ID for associated_uid
                        })
                        .limit(1)
                        .get()

                    if (userRes.data && userRes.data.length > 0) {
                        const user = userRes.data[0]
                        // 如果有关联账号，返回 UID 和二维码
                        guest.associated_uid = user._id
                        if (user.invite_qrcode && user.invite_qrcode.url) {
                            guest.invite_qrcode_url = user.invite_qrcode.url
                        }
                    }
                } catch (err) {
                    console.error('Fetch associated user QR code error:', err)
                }

            } else {
                // Priority 2: Check uni-id-users (Support for normal user invite links)
                const userRes = await db.collection('uni-id-users')
                    .doc(id)
                    .field({
                        nickname: true,
                        avatar: true,
                        role: true,
                        bio: true,
                        identities: true,
                        tags: true,
                        guest_id: true,
                        invite_qrcode: true
                    })
                    .get()

                if (userRes.data && userRes.data.length > 0) {
                    const user = userRes.data[0]

                    // If this user is actually bound to a guest profile, fetch that instead
                    if (user.guest_id) {
                        const realGuestRes = await db.collection('guest_profiles').doc(user.guest_id).get()
                        if (realGuestRes.data && realGuestRes.data.length > 0) {
                            guest = realGuestRes.data[0]
                            guest.associated_uid = user._id
                            if (user.invite_qrcode && user.invite_qrcode.url) {
                                guest.invite_qrcode_url = user.invite_qrcode.url
                            }
                        }
                    }

                    // If still no guest (Regular User), construct a mock guest profile
                    if (!guest) {
                        guest = {
                            _id: user._id, // virtual guest id = user id
                            name: user.nickname || '用户',
                            avatar: user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user._id,
                            type: 'user', // New type
                            bio: user.bio || '这位用户很懒，什么都没写',
                            identities: user.identities || [],
                            tags: user.tags || ['社区成员'],
                            associated_uid: user._id,
                            invite_qrcode_url: (user.invite_qrcode && user.invite_qrcode.url) ? user.invite_qrcode.url : ''
                        }
                    }
                }
            }

            if (!guest) {
                return {
                    code: -1,
                    message: '资料不存在'
                }
            }

            // 可以在这里扩展，比如获取嘉宾主理的项目/活动等
            // 获取嘉宾主理的项目
            try {
                const projects = await db.collection('products')
                    .where({
                        founders: id // assuming founders stores ID (could be guest_id or user_id)
                    })
                    .get()
                guest.projects = projects.data;
            } catch (err) {
                console.error('Fetch projects error:', err);
                guest.projects = [];
            }

            // 获取相关活动 (作为嘉宾参与的)
            try {
                // [FIX: FINAL] Robust query using both Guest ID and User ID
                // This covers cases where the user clicked via User ID or Guest ID
                // and cases where Activity stores either Guest ID or User ID
                const speakerIds = [guest._id];
                if (guest.associated_uid) speakerIds.push(guest.associated_uid);

                // Filter out any null/undefined/empty IDs to prevent query errors
                const validIds = [...new Set(speakerIds)].filter(id => id);

                const activitiesRes = await db.collection('activities')
                    .where({
                        speakers: db.command.in(validIds)
                    })
                    .get()

                guest.speaker_activities = activitiesRes.data;

                // [FIX] Merge directly
                const manualActivities = guest.past_activities || [];
                const dynamicActivities = activitiesRes.data || [];

                // Deduplicate
                const activityMap = new Map();
                [...manualActivities, ...dynamicActivities].forEach(a => {
                    if (a && a._id) activityMap.set(a._id, a);
                });

                guest.past_activities = Array.from(activityMap.values());
            } catch (err) {
                console.error('Fetch speaker activities error:', err);
                guest.speaker_activities = [];
                // If fetch fails, ensure manual activities are still kept
                if (!guest.past_activities) guest.past_activities = [];
            }

            return {
                code: 0,
                data: guest
            }
        } catch (e) {
            console.error('Guest Profile Query Error:', e);
            return {
                code: -1,
                message: '查询失败: ' + e.message
            }
        }
    },

    /**
     * [NEW] 生成嘉宾分享二维码 (兼容未入驻嘉宾)
     * @param {Object} params
     * @param {String} params.id - 嘉宾ID
     */
    async generateShareQrcode({ id }) {
        if (!id) return { code: -1, message: 'ID不能为空' }

        const db = uniCloud.database()
        const guestCollection = db.collection('guest_profiles')

        // 1. Check existing
        const guestRes = await guestCollection.doc(id).get()
        if (guestRes.data.length === 0) return { code: -1, message: '嘉宾不存在' }
        const guest = guestRes.data[0]

        if (guest.share_qrcode && guest.share_qrcode.url) {
            return { code: 0, data: { qrcode_url: guest.share_qrcode.url } }
        }

        // 2. Generate
        try {
            const APPID = 'wx57bdd59a7a3a3e9f'
            const SECRET = 'de106a6f68e226e62d2271ed0b655b18'

            const tokenRes = await uniCloud.httpclient.request(
                `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${SECRET}`,
                { method: 'GET', dataType: 'json' }
            )
            const accessToken = tokenRes.data.access_token

            // Scene: g=GuestID
            const scene = `g=${id}`

            const codeRes = await uniCloud.httpclient.request(
                `https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${accessToken}`,
                {
                    method: 'POST',
                    dataType: 'arraybuffer',
                    headers: { 'Content-Type': 'application/json' },
                    data: {
                        scene: scene,
                        page: 'pages/index/index',
                        width: 430,
                        check_path: false
                    }
                }
            )

            // Upload
            const timestamp = Date.now()
            const fileName = `guest-qrcode/${id}-${timestamp}.png`
            const uploadRes = await uniCloud.uploadFile({
                cloudPath: fileName,
                fileContent: Buffer.from(codeRes.data)
            })

            // Save
            await guestCollection.doc(id).update({
                share_qrcode: {
                    url: uploadRes.fileID,
                    created_at: timestamp
                }
            })

            return { code: 0, data: { qrcode_url: uploadRes.fileID } }

        } catch (e) {
            console.error('Generate Share QR Error:', e)
            return { code: -1, message: '生成失败: ' + e.message }
        }
    }
}
