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

            // Start of Stats Calculation
            const targetUid = guest.associated_uid || (guest.type === 'user' ? guest._id : null);
            const targetGuestId = guest._id; // Assuming guest._id is usable as visitor ID if it's a guest profile

            // 1. Projects (Managed)
            try {
                const projectQuery = [];
                if (targetUid) projectQuery.push({ creator_id: targetUid });
                if (targetGuestId) projectQuery.push({ founders: targetGuestId });

                if (projectQuery.length > 0) {
                    const productsRes = await db.collection('products')
                        .where(db.command.or(...projectQuery))
                        .get();
                    guest.projects = productsRes.data;
                } else {
                    guest.projects = [];
                }
            } catch (err) {
                console.error('Fetch projects error:', err);
                guest.projects = [];
            }

            // 2. Activities (Participated + Speaker)
            let uniqueActivities = [];
            try {
                // A. As Speaker
                if (targetGuestId) {
                    const speakerRes = await db.collection('activities')
                        .where({ speakers: targetGuestId })
                        .field({ _id: 1, title: 1, start_date: 1, cover_image: 1 })
                        .get();
                    if (speakerRes.data) uniqueActivities = [...speakerRes.data];
                }

                // B. As Participant (Registration)
                if (targetUid) {
                    // Lookup registrations -> activities
                    const regRes = await db.collection('registrations')
                        .where({ user_id: targetUid, status: 1 })
                        .get();

                    if (regRes.data && regRes.data.length > 0) {
                        const activityIds = regRes.data.map(r => r.activity_id);
                        if (activityIds.length > 0) {
                            const participatedRes = await db.collection('activities')
                                .where({ _id: db.command.in(activityIds) })
                                .field({ _id: 1, title: 1, start_date: 1, cover_image: 1 })
                                .get();

                            // Merge and Deduplicate
                            const existingIds = new Set(uniqueActivities.map(a => a._id));
                            participatedRes.data.forEach(a => {
                                if (!existingIds.has(a._id)) {
                                    uniqueActivities.push(a);
                                    existingIds.add(a._id);
                                }
                            });
                        }
                    }
                }

                // Sort by date desc
                uniqueActivities.sort((a, b) => b.start_date - a.start_date);
                guest.activity_list = uniqueActivities;

            } catch (err) {
                console.error('Fetch activities error:', err);
                guest.activity_list = [];
            }

            // 3. Follow & Fans
            let followingCount = 0;
            let fansCount = 0;
            try {
                // If it's a registered user (targetUid exists), they can follow others
                if (targetUid) {
                    const followingRes = await db.collection('user_follows')
                        .where({ user_id: targetUid })
                        .count();
                    followingCount = followingRes.total;
                }

                // Fans can be for GuestProfile or UserProfile
                // Usually we check if target_id is either guestId or userId
                // Since follows usually target a specific ID and Type.
                // Assuming 'target_id' matches our guest._id (which could be user ID or guest ID)
                const fansQuery = [];
                if (targetGuestId) fansQuery.push({ target_id: targetGuestId });
                if (targetUid) fansQuery.push({ target_id: targetUid });

                if (fansQuery.length > 0) {
                    const fansRes = await db.collection('user_follows')
                        .where(db.command.or(...fansQuery))
                        .count();
                    fansCount = fansRes.total;
                }
            } catch (err) {
                console.error('Fetch follow stats error:', err);
            }

            // 4. Construct Stats Object
            guest.stats = [
                { value: String(uniqueActivities.length), label: '参与活动' },
                { value: String(guest.projects.length), label: '主理项目' },
                { value: String(followingCount), label: '关注' },
                { value: String(fansCount), label: '粉丝' }
            ];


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
     * [NEW] 查找或创建嘉宾 (用于产品发布等场景)
     * @param {Object} params
     * @param {String} params.keyword - 搜索关键词 (ID/Name)
     * @param {String} params.intro - (Optional) 创建新嘉宾时的简介
     * @param {String} params.avatar - (Optional) 创建新嘉宾时的头像
     */
    async findOrCreate({ keyword, intro, avatar }) {
        if (!keyword) return { code: -1, message: '关键词不能为空' }

        const db = uniCloud.database()
        const guestCollection = db.collection('guest_profiles')
        const userCollection = db.collection('uni-id-users')
        const _ = db.command

        try {
            // 1. Try to find existing guest by ID (exact match)
            let guestRes = await guestCollection.doc(keyword).get().catch(() => ({ data: [] }))
            if (guestRes.data && guestRes.data.length > 0) {
                return { code: 0, data: guestRes.data[0] }
            }

            // 2. Try to find by Name (exact match)
            guestRes = await guestCollection.where({ name: keyword }).get()
            if (guestRes.data && guestRes.data.length > 0) {
                return { code: 0, data: guestRes.data[0] }
            }

            // 3. Try to find by User ID tail (last 6 chars)
            // Note: Cloud DB doesn't support regex on _id efficiently, but for "tail" search we might need regex if full ID not provided.
            // However, typical usage is full ID or Nickname.
            // Let's support RegEx search for Name and Nickname, but for ID better use exact or assumes full ID if length > 10.

            // If keyword looks like an ID, try user collection
            let user = null

            // Try exact user ID
            let userRes = await userCollection.doc(keyword).get().catch(() => ({ data: [] }))
            if (userRes.data && userRes.data.length > 0) {
                user = userRes.data[0]
            } else {
                // Try fuzzy search on nickname
                userRes = await userCollection.where({
                    nickname: new RegExp(keyword, 'i')
                }).limit(1).get()
                if (userRes.data && userRes.data.length > 0) {
                    user = userRes.data[0]
                }
            }

            if (user) {
                // Found a user. Check if they already have a guest profile.
                if (user.guest_id) {
                    let realGuest = await guestCollection.doc(user.guest_id).get().catch(() => ({ data: [] }))
                    if (realGuest.data && realGuest.data.length > 0) {
                        return { code: 0, data: realGuest.data[0] }
                    }
                }

                // User exists but no guest profile -> Create one based on user
                const newGuest = {
                    name: user.nickname || '新嘉宾',
                    avatar: user.avatar || avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + Date.now(),
                    bio: intro || user.bio || '暂无介绍',
                    user_id: user._id, // Link back
                    type: 'expert', // Default type
                    created_at: Date.now()
                }

                const addRes = await guestCollection.add(newGuest)

                // Backfill guest_id to user
                await userCollection.doc(user._id).update({ guest_id: addRes.id })

                return { code: 0, data: { ...newGuest, _id: addRes.id } }
            }

            // 4. No User and No Guest found -> Create Brand New Guest
            const freshGuest = {
                name: keyword,
                avatar: avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + encodeURIComponent(keyword),
                bio: intro || '产品主创',
                type: 'expert',
                created_at: Date.now()
            }
            const createRes = await guestCollection.add(freshGuest)

            return { code: 0, data: { ...freshGuest, _id: createRes.id } }

        } catch (e) {
            console.error('FindOrCreate User Error:', e)
            return { code: -1, message: '操作失败: ' + e.message }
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

        // [FIX] Define guestRes before usage
        const guestRes = await db.collection('guest_profiles').doc(id).get().catch(() => ({ data: [] }))

        if (guestRes.data.length === 0) {
            // [NEW] Try to find in uni-id-users
            const userRes = await db.collection('uni-id-users').doc(id).get().catch(() => ({ data: [] }))
            if (userRes.data.length === 0) {
                return { code: -1, message: '用户不存在' }
            }

            const user = userRes.data[0]
            if (user.share_qrcode && user.share_qrcode.url) {
                return { code: 0, data: { qrcode_url: user.share_qrcode.url } }
            }

            // Generate for User
            return await _generateAndSaveQrCode(id, 'uni-id-users')
        }

        const guest = guestRes.data[0]

        if (guest.share_qrcode && guest.share_qrcode.url) {
            return { code: 0, data: { qrcode_url: guest.share_qrcode.url } }
        }

        // Generate for Guest
        return await _generateAndSaveQrCode(id, 'guest_profiles')
    },
}

async function _generateAndSaveQrCode(id, collectionName) {
    try {
        const APPID = 'wx57bdd59a7a3a3e9f'
        const SECRET = 'de106a6f68e226e62d2271ed0b655b18'

        const tokenRes = await uniCloud.httpclient.request(
            `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${SECRET}`,
            { method: 'GET', dataType: 'json' }
        )
        const accessToken = tokenRes.data.access_token

        // Scene: g=GuestID (works for both User ID and Guest ID if page logic handles it)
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
        const fileName = `share-qrcode/${id}-${timestamp}.png`
        const uploadRes = await uniCloud.uploadFile({
            cloudPath: fileName,
            fileContent: Buffer.from(codeRes.data)
        })

        // Save
        await uniCloud.database().collection(collectionName).doc(id).update({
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
