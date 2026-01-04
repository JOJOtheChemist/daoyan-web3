const { authenticate } = require('../utils/auth')

module.exports = {
    /**
     * 获取当前用户信息（增强版：合并嘉宾库资料）
     */
    async getMyProfile(ctx) {
        const auth = authenticate(ctx)
        if (!auth) {
            return { code: 401, message: '未登录' }
        }

        const db = uniCloud.database()
        const userRes = await db.collection('uni-id-users').doc(auth.uid).get()

        if (userRes.data.length === 0) {
            return { code: -1, message: '用户不存在' }
        }

        let user = userRes.data[0]

        // 如果有关联身份，合并嘉宾库的详细数据
        if (user.guest_id) {
            const guestRes = await db.collection('guest_profiles').doc(user.guest_id).get()
            if (guestRes.data.length > 0) {
                const guest = guestRes.data[0]
                // 合并字段，guest 库中的字段优先级更高
                user = {
                    ...user,
                    guest_info: guest, // 完整保留嘉宾原始信息
                    bio: guest.bio || user.bio || '',
                    identities: guest.identities || user.identities || [],
                    title: guest.title || user.title || ''
                }
            }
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

        return {
            code: 0,
            data: user
        }
    },

    async bindInviter(ctx, { inviterId }) {
        const auth = authenticate(ctx)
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

        // 5. 奖励邀请人1000积分（新增）
        const inviteRewardPoints = 1000
        await db.collection('guest_profiles')
            .where({ _id: inviterId })
            .update({
                points: dbCmd.inc(inviteRewardPoints)
            })

        console.log(`[user-center] 成功绑定邀请关系: ${inviterId} -> ${auth.uid}`)
        console.log(`[user-center] 邀请人 ${inviterId} 获得 ${inviteRewardPoints} 积分`)

        return {
            code: 0,
            message: '绑定成功',
            data: {
                points_awarded: inviteRewardPoints
            }
        }
    },

    async getInviteQrcode(ctx) {
        const auth = authenticate(ctx)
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
    }
}
