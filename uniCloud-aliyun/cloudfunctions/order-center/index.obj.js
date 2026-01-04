// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
    _before: function () {
        // 鉴权检查
        // 这里的 getUniIdToken 只是初步检查，具体内容在业务方法中会再次校验和解析
        const token = this.getUniIdToken()
        if (!token) {
            throw new Error('请先登录')
        }
    },

    /**
     * 创建订单
     * @param {String} itemId - 项目ID（活动/课程/产品）
     * @param {String} itemType - 项目类型 activity/course/product
     * @param {String} ticketName - 门票名称 (itemType为activity时必填)
     */
    async createOrder({ itemId, itemType, ticketName }) {
        if (!itemId || !itemType) {
            return {
                code: -1,
                message: '参数不完整'
            }
        }

        const uid = this.getUniIdToken().uid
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

        // 获取全部可用门票（含数据库配置及全局默认）
        const availableTickets = this.getAvailableTickets(itemData)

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

            // 特殊逻辑：VIP年票
            if (ticketName === 'VIP年票') {
                const userRes = await db.collection('uni-id-users').doc(uid).get()
                const user = userRes.data[0]
                const isVip = user.guest_id || (user.role && user.role.includes('vip'))
                if (isVip) {
                    amount = 0
                } else {
                    amount = 0.1 // 测试费用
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
            await db.collection('registrations').add({
                activity_id: itemId,
                user_id: uid,
                status: orderStatus === 1 ? 1 : 0, // 1=有效, 0=未支付
                ticket_type_name: ticketName || '默认门票',
                amount: amount,
                currency: currency,
                payment_id: orderId,
                payment_status: orderStatus,
                created_at: Date.now()
            })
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

        let uid
        let openid

        // 获取 token，可能是对象也可能是字符串
        const rawToken = this.getUniIdToken()
        console.log('[createRechargeOrder] rawToken:', rawToken)

        // 1. 如果是对象且有 uid，直接使用
        if (rawToken && typeof rawToken === 'object' && rawToken.uid) {
            uid = rawToken.uid
            openid = rawToken.openid
            console.log('Token is object, uid:', uid)
        }
        // 2. 如果是字符串，尝试解析
        else if (typeof rawToken === 'string') {
            console.log('Token is string, attempting parse...')
            try {
                // 方式 A: 尝试 auth-utils
                try {
                    const authUtils = require('auth-utils')
                    const decoded = authUtils.parseToken(rawToken)
                    if (decoded && decoded.uid) {
                        uid = decoded.uid
                        openid = decoded.openid
                        console.log('auth-utils parsed uid:', uid)
                    }
                } catch (e) { console.error('auth-utils error:', e) }

                // 方式 B: 如果 auth-utils 失败或未安装，手动解 Base64
                if (!uid) {
                    // 假设是 Base64 编码的 JSON
                    try {
                        const decodedStr = Buffer.from(rawToken, 'base64').toString('utf-8')
                        // 有时候可能是 jwt "header.payload.sig"，这里简单尝试直接解，或者解中间段
                        let jsonStr = decodedStr
                        if (decodedStr.startsWith('{')) {
                            // 看起来像 JSON
                        } else {
                            // 尝试 JWT 格式？
                            // 暂时只处理简单的 base64 json (根据用户报错信息 eyJ... 看起来就是直接的 json)
                        }

                        const decodedObj = JSON.parse(jsonStr)
                        if (decodedObj.uid) {
                            uid = decodedObj.uid
                            openid = decodedObj.openid
                            console.log('Base64 parsed uid:', uid)
                        }
                    } catch (e) {
                        console.error('Base64 parse error:', e)
                    }
                }
            } catch (e) {
                console.error('[createRechargeOrder] Token parsing failed:', e)
            }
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

        // 如果是活动订单，更新报名状态
        if (order.item_type === 'activity') {
            await db.collection('registrations')
                .where({ payment_id: orderId })
                .update({
                    status: 1, // 有效
                    payment_status: 1
                })
        }

        return {
            code: 0,
            message: '支付成功'
        }
    },

    /**
     * 获取指定活动的所有可用门票（合并数据库配置与全局默认）
     */
    getAvailableTickets(activity) {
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
                price: 0.1,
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
}
