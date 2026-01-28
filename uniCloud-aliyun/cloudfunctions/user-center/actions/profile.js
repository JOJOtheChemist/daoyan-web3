const { authenticate } = require('../utils/auth')
const pointsUtils = require('points-utils')

module.exports = {
    /**
     * 获取当前用户信息（增强版：合并嘉宾库资料）
     */
    async getMyProfile(ctx) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) {
            return { code: 401, message: '未登录' }
        }

        const db = uniCloud.database()
        const userRes = await db.collection('uni-id-users').doc(auth.uid).get()

        if (userRes.data.length === 0) {
            return { code: -1, message: '用户不存在' }
        }

        let user = userRes.data[0]

        // 初始化用户类型，默认为 ['user']
        let userTypes = Array.isArray(user.type) ? user.type : ['user']

        // 如果有关联身份，合并嘉宾库的详细数据
        if (user.guest_id) {
            const guestRes = await db.collection('guest_profiles').doc(user.guest_id).get()
            if (guestRes.data.length > 0) {
                const guest = guestRes.data[0]

                // 合并类型记录
                if (guest.type) {
                    const gTypes = Array.isArray(guest.type) ? guest.type : [guest.type]
                    userTypes = [...new Set([...userTypes, ...gTypes])]
                }

                // 合并字段，guest 库中的字段优先级更高
                user = {
                    ...user,
                    type: userTypes,
                    guest_info: guest, // 完整保留嘉宾原始信息
                    bio: guest.bio || user.bio || '',
                    identities: guest.identities || user.identities || [],
                    title: guest.title || user.title || ''
                }
            }
        } else {
            user.type = userTypes
        }

        // 获取统计数据：收藏的产品数和活动数
        const productFavCount = await db.collection('user_favorites').where({
            user_id: auth.uid,
            type: 'product'
        }).count()

        const activityFavCount = await db.collection('user_favorites').where({
            user_id: auth.uid,
            type: 'activity'
        }).count()

        // 获取最近收藏的产品 (显示在心愿单/收藏区域)
        const recentFavs = await db.collection('user_favorites')
            .where({
                user_id: auth.uid,
                type: 'product'
            })
            .orderBy('created_at', 'desc')
            .limit(10)
            .get()

        let favoriteProducts = []
        if (recentFavs.data.length > 0) {
            const productIds = recentFavs.data.map(f => f.favorite_id)
            const productsRes = await db.collection('products')
                .where({
                    _id: db.command.in(productIds)
                })
                .get()
            // 保持收藏时间顺序
            favoriteProducts = productIds.map(id => productsRes.data.find(p => p._id === id)).filter(Boolean)
        }

        // [NEW] 获取关注统计数据
        // 1. 我关注的数量 (Following)
        const myFollowingCount = await db.collection('user_follows').where({
            follower_id: auth.uid
        }).count()

        // 2. 我的粉丝数量 (Followers)
        // 需统计: 关注我User ID的 + 关注我Guest ID的(如果有)
        let totalFollowers = 0

        // A. 关注我的 User ID
        const myUserFollowers = await db.collection('user_follows').where({
            following_id: auth.uid,
            following_type: 'user'
        }).count()
        totalFollowers += myUserFollowers.total

        // B. 关注我的 Guest ID (若有关联)
        if (user.guest_id) {
            const myGuestFollowers = await db.collection('user_follows').where({
                following_id: user.guest_id,
                following_type: 'guest'
            }).count()
            totalFollowers += myGuestFollowers.total
        }

        // [NEW] Get User Wallet (Balance)
        try {
            const walletRes = await db.collection('user_wallets').where({ user_id: auth.uid }).get()
            if (walletRes.data.length > 0) {
                user.balance = walletRes.data[0].balance || 0
            } else {
                user.balance = 0
            }
        } catch (we) {
            console.error('[user-center] Get Wallet failed', we)
            user.balance = 0
        }

        user.stats = {
            productCount: productFavCount.total,
            activityCount: activityFavCount.total,
            followingCount: myFollowingCount.total,
            followersCount: totalFollowers,
            favProducts: favoriteProducts
        }

        // [NEW] 获取我主理的项目 (Projects)
        // 查找 founders 包含 uid/guest_id 或 creator_id 等于 uid 的产品
        let projectConditions = [
            { founders: auth.uid },
            { creator_id: auth.uid }
        ]
        if (user.guest_id) {
            projectConditions.push({ founders: user.guest_id })
        }

        try {
            const projectsRes = await db.collection('products')
                .where(db.command.or(projectConditions))
                .get()
            user.projects = projectsRes.data
        } catch (e) {
            console.error('[user-center] 获取主理项目失败', e)
            user.projects = []
        }

        // [NEW] 获取会员状态
        try {
            const membershipRes = await db.collection('memberships')
                .where({
                    user_id: auth.uid,
                    status: 'active'
                })
                .get()

            if (membershipRes.data.length > 0) {
                const membership = membershipRes.data[0]
                const isExpired = !membership.expired_at || membership.expired_at < Date.now()
                user.membership = {
                    is_member: membership.status === 'active' && !isExpired,
                    status: isExpired ? 'expired' : 'active',
                    expired_at: membership.expired_at
                }
            } else {
                user.membership = {
                    is_member: false,
                    status: 'none'
                }
            }
        } catch (me) {
            console.error('[user-center] 获取会员状态失败', me)
            user.membership = { is_member: false, status: 'error' }
        }

        // [Self-Repair] 确保 uni-id-users 的 type 与 memberships 表同步
        const currentTypes = user.type || []
        if (Array.isArray(currentTypes) && currentTypes.includes('vip') && !user.membership.is_member) {
            console.log(`[user-center] Self-repair: Removing stale 'vip' role for ${auth.uid}`);
            user.type = currentTypes.filter(t => t !== 'vip');
            await db.collection('uni-id-users').doc(auth.uid).update({
                type: user.type
            });
        }

        return {
            code: 0,
            data: user
        }
    },

    async bindInviter(ctx, { inviterId }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }
        if (!inviterId) return { code: -1, message: '缺少邀请人ID' }
        if (auth.uid === inviterId) return { code: -1, message: '不能邀请自己' }

        const db = uniCloud.database()
        const dbCmd = db.command
        const usersCollection = db.collection('uni-id-users')

        // 1. 检查当前用户是否已有邀请人
        const userRes = await usersCollection.doc(auth.uid).field({ inviter_uid: true, nickname: true, avatar: true }).get()
        if (userRes.data.length === 0) return { code: -1, message: '用户不存在' }

        const user = userRes.data[0]
        if (user.inviter_uid && user.inviter_uid.length > 0) {
            return { code: 0, message: '已有邀请人' }
        }

        // 2. 检查邀请人是否存在
        const inviterRes = await usersCollection.doc(inviterId).get()
        if (inviterRes.data.length === 0) return { code: -1, message: '邀请人不存在' }

        // 3. 建立绑定关系
        await usersCollection.doc(auth.uid).update({
            inviter_uid: [inviterId]
        })

        // 4. 记录日志 invite_logs
        await db.collection('invite_logs').add({
            inviter_id: inviterId,
            new_user_id: auth.uid,
            new_user_nickname: user.nickname || '新用户',
            new_user_avatar: user.avatar || '',
            source: 'share_link',
            status: 'registered',
            create_date: Date.now()
        })

        // 5. 奖励邀请人 1800 积分
        const inviteRewardPoints = 1800
        try {
            await pointsUtils.changePoints(db, {
                userId: inviterId,
                amount: inviteRewardPoints,
                reason: 'invite_registration_reward',
                description: `成功邀请好友注册奖励`,
                relatedId: auth.uid // 被邀请人ID
            })
            console.log(`[user-center] 邀请人 ${inviterId} 获得 ${inviteRewardPoints} 积分 (via points-utils)`)
        } catch (pointsErr) {
            console.error('[user-center] 发放邀请奖励积分失败:', pointsErr)
            // 兜底逻辑：如果不小心因为事务等原因失败了，至少尝试直接更新 (兼容老版本或异常情况)
            await db.collection('uni-id-users').doc(inviterId).update({
                score: dbCmd.inc(inviteRewardPoints)
            })
        }

        console.log(`[user-center] 成功绑定邀请关系: ${inviterId} -> ${auth.uid}`)

        return {
            code: 0,
            message: '绑定成功',
            data: {
                points_awarded: inviteRewardPoints
            }
        }
    },

    async getInviteQrcode(ctx) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const uid = auth.uid
        const db = uniCloud.database()
        const usersCollection = db.collection('uni-id-users')

        // 1. 检查是否已有缓存
        const userRes = await usersCollection.doc(uid).field({ invite_qrcode: true }).get()
        if (userRes.data.length === 0) return { code: -1, message: '用户不存在' }

        const user = userRes.data[0]
        if (user.invite_qrcode && user.invite_qrcode.url) {
            return {
                code: 0,
                data: {
                    qrcode_url: user.invite_qrcode.url,
                    scene: user.invite_qrcode.scene
                }
            }
        }

        // 2. 生成新二维码
        // 使用当前项目的 AppID/Secret
        const APPID = 'wx57bdd59a7a3a3e9f'
        const SECRET = 'de106a6f68e226e62d2271ed0b655b18'

        // 2.1 获取 access_token
        try {
            const tokenRes = await uniCloud.httpclient.request(
                `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${SECRET}`,
                { method: 'GET', dataType: 'json' }
            )

            if (!tokenRes.data.access_token) {
                throw new Error('获取 access_token 失败:' + JSON.stringify(tokenRes.data))
            }
            const accessToken = tokenRes.data.access_token

            let inviteCode = user.my_invite_code
            if (!inviteCode) {
                const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
                inviteCode = ''
                for (let i = 0; i < 6; i++) {
                    inviteCode += chars.charAt(Math.floor(Math.random() * chars.length))
                }
                await usersCollection.doc(uid).update({ my_invite_code: inviteCode })
            }

            const finalScene = `u=${inviteCode}`

            const codeRes = await uniCloud.httpclient.request(
                `https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${accessToken}`,
                {
                    method: 'POST',
                    dataType: 'arraybuffer',
                    headers: { 'Content-Type': 'application/json' },
                    data: {
                        scene: finalScene,
                        page: 'pages/index/index',
                        width: 430,
                        check_path: false
                    }
                }
            )

            // Check error
            const headerStr = Buffer.from(codeRes.data).toString('utf8', 0, 20)
            if (headerStr.indexOf('{"errcode"') === 0) {
                throw new Error('微信接口报错: ' + Buffer.from(codeRes.data).toString('utf8'))
            }

            // 2.3 Upload
            const timestamp = Date.now()
            const fileName = `invite-qrcode/${uid}-${timestamp}.png`
            const uploadRes = await uniCloud.uploadFile({
                cloudPath: fileName,
                fileContent: Buffer.from(codeRes.data)
            })

            // 2.4 Update Cache
            await usersCollection.doc(uid).update({
                invite_qrcode: {
                    url: uploadRes.fileID,
                    scene: finalScene,
                    created_at: timestamp
                }
            })

            return {
                code: 0,
                data: {
                    qrcode_url: uploadRes.fileID,
                    scene: finalScene
                }
            }

        } catch (e) {
            console.error('[user-center] 生成二维码失败', e)
            return { code: -1, message: e.message }
        }
    },

    async resolveInviteCode(ctx, inviteCode) {
        if (!inviteCode) return { code: -1, message: '邀请码为空' }

        const db = uniCloud.database()
        const res = await db.collection('uni-id-users')
            .where({ my_invite_code: inviteCode })
            .field({ _id: true, nickname: true, avatar: true })
            .limit(1)
            .get()

        if (res.data.length === 0) {
            return { code: 404, message: '邀请码无效' }
        }

        const user = res.data[0]
        return {
            code: 0,
            data: {
                inviter_id: user._id,
                nickname: user.nickname,
                avatar: user.avatar
            }
        }
    },

    /**
     * 更新个人资料
     */
    async updateMyProfile(ctx, params) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const { nickname, avatar, bio, identities, social_links } = params
        const db = uniCloud.database()
        const usersCollection = db.collection('uni-id-users')

        const updateData = {}
        if (nickname !== undefined) updateData.nickname = nickname
        if (avatar !== undefined) updateData.avatar = avatar
        if (bio !== undefined) updateData.bio = bio
        if (identities !== undefined) updateData.identities = identities
        if (social_links !== undefined) updateData.social_links = social_links

        if (Object.keys(updateData).length === 0) {
            return { code: 0, message: '无须更新' }
        }

        // 1. 更新 uni-id-users
        await usersCollection.doc(auth.uid).update(updateData)

        // 2. 如果有关联嘉宾身份，同步更新 bio (nickname/avatar 一般只在 user 表维护，除非 guest 表也有冗余)
        // 检查用户是否有关联 guest_id
        const userRes = await usersCollection.doc(auth.uid).field({ guest_id: true }).get()
        if (userRes.data.length > 0 && userRes.data[0].guest_id) {
            const guestId = userRes.data[0].guest_id
            const guestUpdateData = {}

            // 如果 guest 库也存了 bio/identities，则同步更新
            if (bio !== undefined) guestUpdateData.bio = bio
            if (identities !== undefined) guestUpdateData.identities = identities

            if (Object.keys(guestUpdateData).length > 0) {
                await db.collection('guest_profiles').doc(guestId).update(guestUpdateData)
            }
        }

        return {
            code: 0,
            message: '更新成功'
        }
    },

    /**
     * 获取用户参加的活动
     */
    async getUserActivities(ctx) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        const now = Date.now()

        try {
            // 查询用户的活动报名记录
            const registrationsRes = await db.collection('registrations')
                .where({
                    user_id: auth.uid,
                    status: 1 // 1=有效
                })
                .orderBy('created_at', 'desc')
                .get()



            if (registrationsRes.data.length === 0) {

                return {
                    code: 0,
                    data: {
                        upcomingActivities: [],
                        pastActivities: []
                    }
                }
            }


            // 获取所有关联的活动详情
            const activityIds = registrationsRes.data.map(r => r.activity_id)


            const activitiesRes = await db.collection('activities')
                .where({
                    _id: db.command.in(activityIds)
                })
                .get()



            // 创建活动ID到活动详情的映射
            const activityMap = {}
            activitiesRes.data.forEach(activity => {
                activityMap[activity._id] = activity

            })

            // 分类活动：即将参加 vs 历史活动
            const upcomingActivities = []
            const pastActivities = []

            // 使用 Set 来去重，防止同一活动多次报名导致重复显示
            const processedActivityIds = new Set()

            registrationsRes.data.forEach(registration => {
                const activity = activityMap[registration.activity_id]
                if (!activity) {

                    return
                }

                // 如果已经处理过这个活动，跳过
                if (processedActivityIds.has(activity._id)) {
                    return
                }
                processedActivityIds.add(activity._id)

                const activityData = {
                    _id: activity._id,
                    title: activity.title || activity.name,
                    category: activity.category || 'EVENT',
                    start_time: activity.start_time || activity.start_date || 0,
                    end_time: activity.end_time || activity.end_date || 0,
                    location: (activity.location && activity.location.name) || (activity.location && activity.location.address) || '线上',
                    ticket_id: registration.ticket_id || registration._id,
                    reviewed: registration.reviewed || false
                }

                // 优化判断逻辑：优先使用 end_time，如果活动还未结束就算"即将参加"
                // 如果没有 end_time，则用 start_time 判断
                let isUpcoming = false

                const endTime = activity.end_time || activity.end_date
                const startTime = activity.start_time || activity.start_date

                if (endTime) {
                    // 如果有结束时间，判断是否已结束
                    isUpcoming = endTime > now

                } else if (startTime) {
                    // 如果没有结束时间但有开始时间，判断是否还未开始
                    isUpcoming = startTime > now

                } else {
                    // 如果都没有，默认归为即将参加
                    isUpcoming = true

                }

                if (isUpcoming) {
                    upcomingActivities.push(activityData)
                } else {
                    pastActivities.push(activityData)
                }
            })



            // 按时间排序（安全处理 undefined）
            upcomingActivities.sort((a, b) => {
                const timeA = a.start_time || 0
                const timeB = b.start_time || 0
                return timeA - timeB
            })
            pastActivities.sort((a, b) => {
                const timeA = a.start_time || 0
                const timeB = b.start_time || 0
                return timeB - timeA
            })

            return {
                code: 0,
                data: {
                    upcomingActivities,
                    pastActivities
                }
            }
        } catch (error) {
            console.error('[user-center] 获取用户活动失败:', error)
            return {
                code: -1,
                message: '获取活动失败',
                error: error.message
            }
        }
    },

    /**
     * 获取用户公开信息 (用于展示邀请人等)
     */
    async getPublicUserInfo(ctx, { userId }) {
        if (!userId) return { code: -1, message: '缺少用户ID' }

        const db = uniCloud.database()
        try {
            const userIdVal = userId
            const userRes = await db.collection('uni-id-users')
                .doc(userIdVal)
                .field({ nickname: 1, avatar: 1, type: 1 })
                .get()

            if (userRes.data.length === 0) {
                return { code: 404, message: '用户不存在' }
            }

            const userData = userRes.data[0]

            // [MODIFIED] Check exclusively for city partner status via city_partners table
            // Based on user feedback, the type field in uni-id-users might be stale or not reflect expiry
            const partnerRes = await db.collection('city_partners')
                .where({
                    user_id: userIdVal,
                    status: 'active'
                })
                .get()

            const isCityPartner = partnerRes.data.length > 0

            return {
                code: 0,
                data: {
                    ...userData,
                    is_city_partner: isCityPartner
                }
            }
        } catch (e) {
            console.error('[user-center] getPublicUserInfo error:', e)
            return { code: -1, message: '系统繁忙' }
        }
    },

    /**
     * 获取提现收款码
     */
    async getPaymentQrcode(ctx) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        const userRes = await db.collection('uni-id-users').doc(auth.uid).field({ payment_qrcode: 1 }).get()

        return {
            code: 0,
            data: {
                payment_qrcode: userRes.data[0]?.payment_qrcode || ''
            }
        }
    },

    /**
     * 更新提现收款码
     */
    async updatePaymentQrcode(ctx, { url }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }
        if (!url) return { code: -1, message: 'URL不能为空' }

        const db = uniCloud.database()
        await db.collection('uni-id-users').doc(auth.uid).update({
            payment_qrcode: url
        })

        return {
            code: 0,
            message: '保存成功'
        }
    }
}
