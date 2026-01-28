// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
    _before: function () {
        // 鉴权检查
        const token = this.getUniIdToken()
        if (!token) {
            throw new Error('请先登录')
        }
    },


    async createOrder({ itemId, itemType, ticketName }) {
        if (!itemId || !itemType) {
            return {
                code: -1,
                message: '参数不完整'
            }
        }

        // 核心修复：确保 itemId 是字符串且 uid 存在
        console.log('[order-center] createOrder params:', JSON.stringify({ itemId, itemType, ticketName }))

        if (!itemId) return { code: -1, message: '项目ID判定为空' }
        if (typeof itemId !== 'string' && typeof itemId !== 'number') {
            // 如果 itemId 是对象，直接拒绝
            console.error('[order-center] itemId is invalid type:', typeof itemId)
            return { code: -1, message: '无效的项目ID格式' }
        }

        const uid = extractUid(this.getUniIdToken())
        console.log('[order-center] Resolved UID:', uid)

        if (!uid) {
            return { code: -1, message: '用户信息异常，请重新登录' }
        }

        const db = uniCloud.database()
        const _ = db.command

        // 根据itemType查询对应的项目信息
        let itemData
        let collectionName

        switch (itemType) {
            case 'activity':
                collectionName = 'activities'
                break
            case 'course':
                collectionName = 'courses'
                break
            case 'product':
                collectionName = 'products'
                break
            default:
                return {
                    code: -1,
                    message: '无效的项目类型'
                }
        }

        const itemResult = await db.collection(collectionName).doc(itemId).get()
        if (itemResult.data.length === 0) {
            return {
                code: -1,
                message: '项目不存在'
            }
        }

        itemData = itemResult.data[0]

        // 核心：防止重复报名
        if (itemType === 'activity') {
            const existingReg = await db.collection('registrations')
                .where({
                    activity_id: itemId,
                    user_id: uid,
                    status: 1 // 1=有效
                })
                .count()

            if (existingReg.total > 0) {
                return { code: -1, message: '您已报名参加此活动，无需重复报名' }
            }
        }

        // 获取全部可用门票（含数据库配置及全局默认）
        const availableTickets = getAvailableTickets(itemData)

        // 确定金额和货币
        let amount = 0
        let currency = 'CNY'
        let ticketInfo = null

        if (itemType === 'activity') {
            ticketInfo = availableTickets.find(t => t.name === ticketName)
            if (!ticketInfo) {
                return { code: -1, message: '请选择有效的门票类型' }
            }
            amount = ticketInfo.price || 0
            currency = ticketInfo.currency || 'CNY'

            // 获取用户信息用于身份校验
            const userRes = await db.collection('uni-id-users').doc(uid).get()
            const user = userRes.data[0]
            const userTypes = user.type || ['user']

            // 校验特定门票身份
            if (ticketInfo.is_student || ticketName === '学生票') {
                // Get student identity record
                const studentRes = await db.collection('student_identities')
                    .where({
                        user_id: uid,
                        status: 'active'
                    })
                    .get()

                const studentIdentity = studentRes.data[0]
                const isStudent = !!studentIdentity || (user.type && Array.isArray(user.type) && user.type.includes('student'))
                const studentExpiryDate = studentIdentity ? studentIdentity.expired_at : (user.student_expiry_date || null)
                const isExpired = studentExpiryDate && studentExpiryDate < Date.now()

                if (!isStudent) {
                    return { code: -1, message: '该门票仅限认证学生购买' }
                }
                if (isExpired) {
                    return { code: -1, message: '您的学生身份已过期，请重新认证' }
                }
                amount = 0 // 认证学生免费
            } else if (ticketInfo.is_guest || ticketName === '嘉宾票') {
                if (!userTypes.includes('guest') && !user.guest_id) {
                    return { code: -1, message: '该门票仅限特邀嘉宾购买' }
                }
                amount = 0 // 嘉宾免费
            } else if (ticketName === 'VIP年票' || (ticketInfo.price === 399 && ticketName.includes('VIP'))) {
                // 3. 核心逻辑：只查 memberships 表中的活跃记录（VIP 体系）
                const membershipRes = await db.collection('memberships').where({
                    user_id: uid,
                    status: 'active',
                    expired_at: _.gt(Date.now())
                }).get()

                const isVip = membershipRes.data.length > 0
                console.log(`[order-center] VIP Check for ${uid}: Found ${membershipRes.data.length} active records. IsVip=${isVip}. Result: ${JSON.stringify(membershipRes.data)}`)

                if (isVip) {
                    amount = 0 // 会员免费
                } else {
                    // 非 VIP 不能购买此票
                    console.log(`[order-center] Rejecting ${uid} for VIP ticket (not a member)`)
                    return { code: -1, message: '该门票仅限会员免费领取，请先开通会员' }
                }
            }
        } else if (itemType === 'course') {
            amount = itemData.price_value || 0
            currency = itemData.price_type === 'points' ? 'POINTS' : 'CNY'
        } else if (itemType === 'product') {
            amount = itemData.price || 0
        }

        // 处理积分扣除 (如果已经是积分且足够，直接完成订单)
        let orderStatus = 0 // 待支付
        let paymentMethod = currency === 'POINTS' ? 'points' : 'wechat'

        if (amount === 0) {
            orderStatus = 1 // 已支付
            paymentMethod = 'free'
        } else if (currency === 'POINTS') {
            // 检查积分是否足够
            const userRes = await db.collection('uni-id-users').doc(uid).get()
            const user = userRes.data[0]
            const currentScore = user.score || 0
            if (currentScore < amount) {
                return { code: -1, message: '积分不足' }
            }
            // 扣除积分
            await db.collection('uni-id-users').doc(uid).update({
                score: _.inc(-amount)
            })
            orderStatus = 1
        }

        // 创建订单
        const orderData = {
            user_id: uid,
            item_id: itemId,
            item_type: itemType,
            ticket_name: ticketName,
            amount: amount,
            currency: currency,
            status: orderStatus,
            payment_method: paymentMethod,
            created_at: Date.now(),
            paid_at: orderStatus === 1 ? Date.now() : null
        }

        const orderResult = await db.collection('orders').add(orderData)
        const orderId = orderResult.id

        // 如果是活动报名，同步创建 registration 记录
        if (itemType === 'activity') {
            // Ensure we have user info to get identities
            let userIdentities = []
            try {
                // Check if we already fetched user (e.g. for VIP/Points check) - optimization
                // or just fetch fresh fields
                const uRes = await db.collection('uni-id-users').doc(uid).field({ identities: 1, identity: 1 }).get()
                if (uRes.data && uRes.data.length > 0) {
                    const u = uRes.data[0]
                    if (Array.isArray(u.identities)) {
                        userIdentities = u.identities
                    } else if (u.identity) {
                        // Fallback for flat identity field
                        userIdentities = [u.identity]
                    }
                }
            } catch (e) {
                console.error('Fetch user identities error:', e)
            }

            const regData = {
                activity_id: itemId,
                user_id: uid,
                status: orderStatus === 1 ? 1 : 0, // 1=有效, 0=未支付
                ticket_type_name: ticketName || '默认门票',
                amount: amount,
                currency: currency,
                payment_id: orderId,
                payment_status: orderStatus,
                identities: userIdentities, // Save identities array
                identity: userIdentities.length > 0 ? userIdentities[0] : '', // Save primary identity for legacy support
                created_at: Date.now()
            }

            await db.collection('registrations').add(regData)

            // 如果已经支付（积分或免费），同步更新活动统计
            if (orderStatus === 1) {
                await db.collection('activity_stats')
                    .where({ activity_id: itemId })
                    .update({
                        total_registrations: _.inc(1),
                        updated_at: Date.now()
                    })
            }
        }

        return {
            code: 0,
            data: {
                orderId: orderId,
                amount: amount,
                currency: currency,
                isPaid: orderStatus === 1
            }
        }
    },

    /**
     * 创建充值订单（测试用）
     * @param {Number} amount - 金额（元）
     * @param {String} inviterId - 邀请人ID (可选)
     */
    async createRechargeOrder({ amount, inviterId }) {
        if (!amount || amount <= 0) {
            return {
                code: -1,
                message: '金额无效'
            }
        }

        let uid = extractUid(this.getUniIdToken())
        let openid

        const rawToken = this.getUniIdToken()
        if (rawToken && typeof rawToken === 'object') {
            openid = rawToken.openid
        }

        if (!uid) {
            return {
                code: -1,
                message: 'UID解析失败(Debug): ' + JSON.stringify(rawToken)
            }
        }

        // 如果token中没有openid，尝试从数据库获取
        if (!openid) {
            try {
                const db = uniCloud.database()
                const userRes = await db.collection('uni-id-users').doc(uid).field({ wx_openid: 1 }).get()
                if (userRes.data && userRes.data.length > 0) {
                    const user = userRes.data[0]
                    // 兼容不同版本的 uni-id openid 存储结构
                    if (user.wx_openid) {
                        if (typeof user.wx_openid === 'string') {
                            openid = user.wx_openid
                        } else if (user.wx_openid['mp-weixin']) {
                            openid = user.wx_openid['mp-weixin']
                        }
                    }
                }
            } catch (e) {
                console.error('[createRechargeOrder] getUserInfo failed', e)
                // 不阻断，继续尝试后续
            }
        }

        if (!openid) {
            return {
                code: -1,
                message: '无法获取用户OpenID，请确认已通过微信登录'
            }
        }

        let uniPay
        try {
            uniPay = require('uni-pay')
        } catch (e) {
            return {
                code: -500,
                message: '后端缺少 uni-pay 模块，请检查依赖安装'
            }
        }

        // 尝试初始化 uni-pay
        let payInstance
        try {
            const path = require('path')
            const fs = require('fs')

            // 获取 uni-config-center 导出的配置
            const payConfig = require('uni-config-center')({
                pluginId: 'uni-pay'
            }).config()

            if (!payConfig || !payConfig.wxpay) {
                throw new Error('uni-config-center 缺少 uni-pay/wxpay 配置')
            }

            const wxConfig = { ...payConfig.wxpay }

            // 手动处理证书路径 (因为 config.json 无法使用 path.join)
            // 查找 uni-config-center 的根目录
            const configCenterPath = path.dirname(require.resolve('uni-config-center'))

            if (wxConfig.pfx) {
                // 如果是相对路径，转换为绝对路径并读取文件内容
                const pfxPath = path.resolve(configCenterPath, 'uni-pay', wxConfig.pfx)
                if (fs.existsSync(pfxPath)) {
                    wxConfig.pfx = fs.readFileSync(pfxPath)
                }
            }
            // 处理 V3 证书
            if (wxConfig.appCertPath) {
                const certPath = path.resolve(configCenterPath, 'uni-pay', wxConfig.appCertPath)
                if (fs.existsSync(certPath)) {
                    wxConfig.appCertPath = fs.readFileSync(certPath)
                }
            }
            if (wxConfig.appPrivateKeyPath) {
                const keyPath = path.resolve(configCenterPath, 'uni-pay', wxConfig.appPrivateKeyPath)
                if (fs.existsSync(keyPath)) {
                    wxConfig.appPrivateKeyPath = fs.readFileSync(keyPath)
                }
            }

            // 使用 initWeixin 初始化实例
            payInstance = uniPay.initWeixin(wxConfig)
        } catch (e) {
            return {
                code: -501,
                message: 'uni-pay 初始化失败: ' + e.message
            }
        }

        try {
            const orderNo = 'recharge-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6)
            const res = await payInstance.getOrderInfo({
                openid: openid,
                total_fee: Math.round(amount * 100), // 转为分
                out_trade_no: orderNo,
                subject: '余额充值测试',
                body: '余额充值测试-0.1元',
                notify_url: 'https://fc-mp-57bdd59a-7a3a-3e9f-8f01-20df8862f187.next.bspapp.com/uni-pay-callback',
                attach: inviterId ? JSON.stringify({ inviter_id: inviterId }) : '' // 将邀请人ID放入 attach 字段
            })

            return {
                code: 0,
                data: res
            }
        } catch (e) {
            return {
                code: -502,
                message: '创建支付订单失败: ' + (e.message || e)
            }
        }
    },

    /**
     * 支付回调处理（微信支付）
     * 注意：实际生产环境需要验证微信签名
     */
    async paymentCallback({ orderId, transactionId }) {
        if (!orderId || !transactionId) {
            return {
                code: -1,
                message: '参数不完整'
            }
        }

        const db = uniCloud.database()

        const orderRes = await db.collection('orders').doc(orderId).get()
        if (orderRes.data.length === 0) {
            return { code: -1, message: '订单不存在' }
        }
        const order = orderRes.data[0]

        // 更新订单状态
        await db.collection('orders')
            .doc(orderId)
            .update({
                status: 1, // 已支付
                transaction_id: transactionId,
                paid_at: Date.now()
            })

        // 如果是活动订单，更新报名状态和统计
        if (order.item_type === 'activity') {
            const _ = db.command
            await db.collection('registrations')
                .where({ payment_id: orderId })
                .update({
                    status: 1, // 有效
                    payment_status: 1
                })

            // 更新活动统计
            await db.collection('activity_stats')
                .where({ activity_id: order.item_id })
                .update({
                    total_registrations: _.inc(1),
                    updated_at: Date.now()
                })
        }

        return {
            code: 0,
            message: '支付成功'
        }
    }
}

/**
 * 获取指定活动的所有可用门票（合并数据库配置与全局默认）
 */
function getAvailableTickets(activity) {
    const platformTickets = [
        {
            name: "积分兑换",
            price: 3990,
            currency: "POINTS",
            description: "使用 3990 积分即可兑换"
        },
        {
            name: "学生票",
            price: 0,
            currency: "CNY",
            is_student: true,
            description: "学生专属免费票"
        },
        {
            name: "嘉宾票",
            price: 0,
            currency: "CNY",
            is_guest: true,
            description: "特邀嘉宾免费票"
        },
        {
            name: "VIP年票",
            price: 399,
            currency: "CNY",
            description: "如果是 VIP 则免费"
        }
    ]

    let tickets = [...platformTickets]

    // 合并活动自定义门票 (去重)
    if (activity.ticket_types && activity.ticket_types.length > 0) {
        activity.ticket_types.forEach(t => {
            if (!tickets.find(existing => existing.name === t.name)) {
                tickets.push(t)
            }
        })
    }

    return tickets
}

/**
 * 从 Token 中提取用户ID
 */
function extractUid(rawToken) {
    if (!rawToken) return null
    console.log('[order-center] extractUid rawToken:', JSON.stringify(rawToken))

    // 1. 如果 rawToken 是对象 (Cloud Object 自动解析)
    if (typeof rawToken === 'object') {
        if (rawToken.uid) return String(rawToken.uid)
        if (rawToken._id) return String(rawToken._id)
    }

    // 2. 如果 rawToken 是字符串 (JWT)
    if (typeof rawToken === 'string' && rawToken.length > 0) {
        try {
            // 优先尝试 auth-utils
            const authUtils = require('auth-utils')
            const decoded = authUtils.parseToken(rawToken)
            if (decoded && decoded.uid) return String(decoded.uid)
        } catch (e) {
            console.error('[order-center] auth-utils parse failed:', e)
        }

        // 兜底尝试手动解 payload 段 (JWT: header.payload.signature)
        try {
            const parts = rawToken.split('.')
            if (parts.length === 3) {
                const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'))
                if (payload.uid) return String(payload.uid)
            }
        } catch (e) {
            console.error('[order-center] JWT manual parse failed:', e)
        }

        // 兜底尝试整串 base64 解码 (兼容老版本或透传)
        try {
            const decodedStr = Buffer.from(rawToken, 'base64').toString('utf-8')
            const decodedObj = JSON.parse(decodedStr)
            if (decodedObj.uid) return String(decodedObj.uid)
        } catch (e) {
            console.error('[order-center] Base64 whole parse failed:', e)
        }
    }

    console.error('[order-center] Failed to extract UID from token')
    return null
}
