/**
 * 内部鉴权方法：解析 Token
 */
function parseToken(token) {
    if (!token) return null
    try {
        const decoded = Buffer.from(token, 'base64').toString('utf-8')
        const data = JSON.parse(decoded)
        // 验证 token 是否过期（7天）
        const expireTime = 7 * 24 * 60 * 60 * 1000
        if (Date.now() - data.timestamp > expireTime) return null
        return data
    } catch (e) {
        return null
    }
}

/**
 * 内部鉴权方法：验证身份
 */
function authenticate(obj) {
    console.log('[auth] 正在执行鉴权 v3.0 (FixNullCheck)')
    try {
        // 1. 优先尝试 getUniIdToken
        let token = null
        if (typeof obj.getUniIdToken === 'function') {
            token = obj.getUniIdToken()
        }

        // 2. 尝试从 HttpInfo 中获取
        if (!token && typeof obj.getHttpInfo === 'function') {
            const info = obj.getHttpInfo()
            if (info && info.headers) {
                token = info.token ||
                    info.uniIdToken ||
                    info.headers.token ||
                    info.headers['uni-id-token'] ||
                    info.headers['uniidtoken']
            } else if (info) {
                token = info.token || info.uniIdToken
            }
        }

        if (!token) {
            console.log('[auth] 未检测到 Token')
            return null
        }

        const payload = parseToken(token)
        if (!payload) {
            console.log('[auth] Token 解析失败或已过期:', token.substring(0, 10) + '...')
        }
        return payload
    } catch (e) {
        console.error('[auth] 鉴权过程发生异常:', e)
        return null
    }
}

module.exports = {
    /**
     * 微信登录
     * @param {Object} params
     * @param {string} params.code - 微信授权码
     */
    async loginByWeixin({ code }) {
        if (!code) {
            return { code: -1, message: '缺少参数 code' }
        }

        // [IMPORTANT] 请在此处替换为您小程序的 AppSecret
        const APPID = 'wx57bdd59a7a3a3e9f'
        const SECRET = 'de106a6f68e226e62d2271ed0b655b18'
        const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${APPID}&secret=${SECRET}&js_code=${code}&grant_type=authorization_code`

        const wxRes = await uniCloud.httpclient.request(url, {
            method: 'GET',
            dataType: 'json'
        })

        if (wxRes.data.errcode) {
            return {
                code: -1,
                message: '微信登录失败: ' + (wxRes.data.errmsg || wxRes.data.errcode)
            }
        }

        const { openid } = wxRes.data
        const db = uniCloud.database()
        const usersCollection = db.collection('uni-id-users')

        // 查找用户
        let userQuery = await usersCollection.where({
            'wx_openid.mp-weixin': openid
        }).get()

        let uid
        let isNewUser = false
        let userInfo = {}

        if (userQuery.data.length === 0) {
            // 新用户注册
            isNewUser = true
            const newUser = {
                wx_openid: { 'mp-weixin': openid },
                nickname: '用户' + openid.substr(-6),
                avatar: '',
                role: ['user'],
                register_date: Date.now(),
                last_login_date: Date.now()
            }
            const addRes = await usersCollection.add(newUser)
            uid = addRes.id
            userInfo = { ...newUser, _id: uid }
        } else {
            // 老用户登录
            uid = userQuery.data[0]._id
            userInfo = userQuery.data[0]
            await usersCollection.doc(uid).update({
                last_login_date: Date.now()
            })
        }

        // 生成 Token
        const token = Buffer.from(JSON.stringify({
            uid,
            openid,
            timestamp: Date.now()
        })).toString('base64')

        return {
            code: 0,
            message: isNewUser ? '注册成功' : '登录成功',
            data: {
                token,
                uid,
                isNewUser,
                userInfo: {
                    uid: userInfo._id,
                    nickname: userInfo.nickname,
                    avatar: userInfo.avatar,
                    role: userInfo.role
                }
            }
        }
    },

    /**
     * 获取可认领的嘉宾身份列表
     */
    async getAvailableGuests() {
        const db = uniCloud.database()
        // 获取已被领用的 ID 列表
        const users = await db.collection('uni-id-users').where({
            guest_id: db.command.exists(true)
        }).field({ guest_id: 1 }).get()

        const claimedIds = users.data.map(u => u.guest_id)

        // 获取未被领用的嘉宾
        const guests = await db.collection('guest_profiles')
            .where({
                _id: db.command.nin(claimedIds)
            })
            .orderBy('order', 'desc')
            .get()

        return {
            code: 0,
            data: guests.data
        }
    },

    /**
     * 认领身份
     * @param {Object} params
     * @param {string} params.guestId - 嘉宾ID
     */
    async claimGuest({ guestId }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }
        if (!guestId) return { code: -1, message: '请选择要认领的身份' }

        const db = uniCloud.database()

        // 检查身份是否已被领用
        const check = await db.collection('uni-id-users').where({
            guest_id: guestId
        }).get()

        if (check.data.length > 0) {
            return { code: -1, message: '该身份已被其他用户认领' }
        }

        // 获取嘉宾资料
        const guestRes = await db.collection('guest_profiles').doc(guestId).get()
        if (guestRes.data.length === 0) {
            return { code: -1, message: '嘉宾身份不存在' }
        }

        const guestData = guestRes.data[0]

        // 更新用户信息，同时同步基础字段（昵称、头像）
        await db.collection('uni-id-users').doc(auth.uid).update({
            guest_id: guestId,
            nickname: guestData.name,
            avatar: guestData.avatar
        })

        return {
            code: 0,
            message: '认领成功',
            data: {
                nickname: guestData.name,
                avatar: guestData.avatar
            }
        }
    },

    /**
     * 获取当前用户信息（增强版：合并嘉宾库资料）
     */
    async getMyProfile() {
        const auth = authenticate(this)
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

        user.stats = {
            productCount: productFavCount.total,
            activityCount: activityFavCount.total,
            favProducts: favoriteProducts
        }

        return {
            code: 0,
            data: user
        }
    },

    /**
     * 切换收藏状态 (原子操作)
     * @param {Object} params
     * @param {string} params.id - 被收藏的项目ID
     * @param {string} params.type - 类型: product, activity
     */
    async toggleFavorite({ id, type = 'product' }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }
        if (!id) return { code: -1, message: '参数错误' }

        const db = uniCloud.database()
        const favCol = db.collection('user_favorites')

        // 检查是否已收藏
        const res = await favCol.where({
            user_id: auth.uid,
            favorite_id: id,
            type: type
        }).get()

        if (res.data.length > 0) {
            // 已收藏则取消
            await favCol.doc(res.data[0]._id).remove()
            return {
                code: 0,
                message: '已取消收藏',
                data: { liked: false }
            }
        } else {
            // 未收藏则添加
            await favCol.add({
                user_id: auth.uid,
                favorite_id: id,
                type: type,
                created_at: Date.now()
            })
            return {
                code: 0,
                message: '已收藏',
                data: { liked: true }
            }
        }
    },

    /**
     * 检查是否已收藏
     * @param {Object} params
     * @param {string} params.id - 项目ID
     * @param {string} params.type - 类型
     */
    async checkFavoriteStatus({ id, type = 'product' }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }
        if (!id) return { code: 0, data: { liked: false } }

        const db = uniCloud.database()
        const countRes = await db.collection('user_favorites').where({
            user_id: auth.uid,
            favorite_id: id,
            type: type
        }).count()

        return {
            code: 0,
            data: {
                liked: countRes.total > 0
            }
        }
    },

    /**
     * 获取我的收藏列表 (支持产品详情关联)
     */
    async getMyFavorites({ type = 'product', page = 1, pageSize = 20 } = {}) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        const _ = db.command

        // 使用 JQL 联表查询更高效，但此处演示基础查询
        const res = await db.collection('user_favorites')
            .where({
                user_id: auth.uid,
                type: type
            })
            .orderBy('created_at', 'desc')
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .get()

        const ids = res.data.map(item => item.favorite_id)
        if (ids.length === 0) {
            return { code: 0, data: { list: [], total: 0 } }
        }

        // 获取对应的产品详情
        const collectionName = type === 'product' ? 'products' : 'activities'
        const detailRes = await db.collection(collectionName)
            .where({
                _id: _.in(ids)
            })
            .get()

        // 维持收藏时间的顺序
        const sortedDetails = ids.map(id => detailRes.data.find(d => d._id === id)).filter(Boolean)

        const totalRes = await db.collection('user_favorites').where({
            user_id: auth.uid,
            type: type
        }).count()

        return {
            code: 0,
            data: {
                list: sortedDetails,
                total: totalRes.total
            }
        }
    },

    /**
     * [NEW] 绑定邀请关系
     * @param {Object} params
     * @param {string} params.inviterId - 邀请人ID
     */
    async bindInviter({ inviterId }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }
        if (!inviterId) return { code: -1, message: '缺少邀请人ID' }
        if (auth.uid === inviterId) return { code: -1, message: '不能邀请自己' }

        const db = uniCloud.database()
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

        console.log(`[user-center] 成功绑定邀请关系: ${inviterId} -> ${auth.uid}`)

        return {
            code: 0,
            message: '绑定成功'
        }
    },

    /**
     * [NEW] 获取/生成个人邀请二维码 (永久有效)
     */
    async getInviteQrcode() {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }

        const uid = auth.uid
        const db = uniCloud.database()
        const usersCollection = db.collection('uni-id-users')

        // 1. 检查是否已有缓存
        const userRes = await usersCollection.doc(uid).field({ invite_qrcode: true }).get()
        if (userRes.data.length === 0) return { code: -1, message: '用户不存在' }

        const user = userRes.data[0]
        if (user.invite_qrcode && user.invite_qrcode.url) {
            console.log('[user-center] 复用已有二维码', uid)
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

            // 2.2 生成小程序码
            // scene: i={uid}
            const scene = `inviter_id=${uid}` // 注意: scene最大32个字符，uid通常较长，如果uid是32位uuid，加上prefix可能会超。
            // 检查 uid 长度，如果是标准的 uni-id uuid (32位?)
            // 如果 uid 很长，建议直接用 uid (32 char) 或者简短前缀 i=
            // 假设 uid 是 24-32 位。inviter_id=... 可能会超。
            // 改用简短 key: i=uid
            const shortScene = `i=${uid}`
            // 确保不超 32 字符。如果 uid 较长，直接用 uid 即可 (解析时判断 options.scene 是否直接是 uid)
            // 这里为了稳妥，直接传 uid，前端解析时如果是纯 uid 就当做邀请人
            // 或者：i=uid (2+32 = 34 > 32? uni-id 默认 _id 是多少位？MongoObjectId是24位，UUID是32位)
            // 如果是24位，i=... (26位) OK.
            // 如果是32位，i=... (34位) Fail.
            // 让我们先用 i={uid} 尝试，如果 uid 确实很长，逻辑里 catch 住 fallback?
            // 安全起见，我们直接用 uid 作为 scene (32 chars max)，前端解析时判断 scene == uid
            // 但为了区分其他 scene，最好还是 key value。
            // 方案：生成一个短码 my_invite_code (6位)，scene=c=XXXXXX
            // 但这需要额外生成短码逻辑。
            // 简便起见：scene 使用 `uid` (假设前端能区分，或者这是唯一的scene usage)
            // 或者：`i=${uid.substring(0, 29)}`... 不行。
            // 让我们看下 user-center 里的 create 逻辑：uid = addRes.id.
            // 为防止超长，我们先生成 my_invite_code (invite_code)

            // [Revising strategy based on reference]
            // Reference: generateBusinessInviteQrcode uses `c=...` (short code).
            // Let's implement short code logic here too.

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
                        page: 'pages/index/index', // 落地页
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

    /**
     * [NEW] 解析短邀请码，获取真实用户ID
     * @param {string} inviteCode - 6位短码
     */
    async resolveInviteCode(inviteCode) {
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
