const { authenticate } = require('../utils/auth')

module.exports = {
    /**
     * 获取用户会员状态
     */
    async getMembershipStatus(ctx) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        const res = await db.collection('memberships')
            .where({
                user_id: auth.uid,
                status: 'active'
            })
            .get()

        if (res.data.length > 0) {
            const membership = res.data[0]
            // 检查是否过期
            if (membership.expired_at && membership.expired_at < Date.now()) {
                return {
                    code: 0,
                    data: {
                        is_member: false,
                        status: 'expired',
                        expired_at: membership.expired_at
                    }
                }
            }
            return {
                code: 0,
                data: {
                    is_member: true,
                    status: 'active',
                    expired_at: membership.expired_at
                }
            }
        }

        return {
            code: 0,
            data: {
                is_member: false,
                status: 'none'
            }
        }
    },

    /**
     * 创建会员订单
     */
    async createMembershipOrder(ctx, { amount = 399, referrerId = '' }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const uid = auth.uid
        const db = uniCloud.database()

        // 0. 获取用户信息（需要 openid）
        const userRes = await db.collection('uni-id-users').doc(uid).field({ wx_openid: 1 }).get()
        if (userRes.data.length === 0) return { code: 404, message: '用户不存在' }
        const user = userRes.data[0]

        // 兼容 MP-WEIXIN 的 openid 获取
        let openid = ''
        if (user.wx_openid) {
            if (typeof user.wx_openid === 'string') {
                openid = user.wx_openid
            } else if (user.wx_openid['mp-weixin']) {
                openid = user.wx_openid['mp-weixin']
            }
        }

        if (!openid) {
            return { code: -1, message: '无法获取登录信息，请重试' }
        }

        // 1. 生成业务订单号
        const orderNo = 'MEM-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6)

        // 2. 创建订单记录 (status=0 待支付)
        const orderData = {
            user_id: uid,
            order_no: orderNo,
            amount: amount,
            status: 0,
            payment_method: 'wechat',
            referrer_id: referrerId, // [NEW] 保存邀请人ID
            created_at: Date.now()
        }

        const orderResult = await db.collection('membership_orders').add(orderData)

        // 3. 调用 uni-pay 获取正式支付参数
        try {
            const path = require('path')
            const fs = require('fs')
            const uniPay = require('uni-pay')
            const uniConfigCenter = require('uni-config-center')

            const payConfig = uniConfigCenter({ pluginId: 'uni-pay' }).config()
            if (!payConfig || !payConfig.wxpay) {
                throw new Error('支付配置缺失')
            }

            const wxConfig = { ...payConfig.wxpay }
            const configCenterPath = path.dirname(require.resolve('uni-config-center'))

            // 处理证书绝对路径
            if (wxConfig.pfx) {
                const pfxPath = path.resolve(configCenterPath, 'uni-pay', wxConfig.pfx)
                if (fs.existsSync(pfxPath)) wxConfig.pfx = fs.readFileSync(pfxPath)
            }
            if (wxConfig.appCertPath) {
                const certPath = path.resolve(configCenterPath, 'uni-pay', wxConfig.appCertPath)
                if (fs.existsSync(certPath)) wxConfig.appCertPath = fs.readFileSync(certPath)
            }
            if (wxConfig.appPrivateKeyPath) {
                const keyPath = path.resolve(configCenterPath, 'uni-pay', wxConfig.appPrivateKeyPath)
                if (fs.existsSync(keyPath)) wxConfig.appPrivateKeyPath = fs.readFileSync(keyPath)
            }

            const payInstance = uniPay.initWeixin(wxConfig)

            const payRes = await payInstance.getOrderInfo({
                openid: openid,
                total_fee: Math.round(amount * 100), // 转为分
                out_trade_no: orderNo,
                subject: '开通/续费会员',
                body: '道衍Web3-会员权益',
                notify_url: 'https://fc-mp-57bdd59a-7a3a-3e9f-8f01-20df8862f187.next.bspapp.com/uni-pay-callback' // 注意：可能需要专门的回调处理，但目前先共用
            })

            console.log('[createMembershipOrder] payRes:', JSON.stringify(payRes))

            return {
                code: 0,
                message: '订单已创建',
                data: {
                    orderId: orderResult.id,
                    orderNo: orderNo,
                    amount: amount,
                    orderInfo: payRes // 正式给前端使用的支付参数
                }
            }
        } catch (e) {
            console.error('[createMembershipOrder] Error:', e)
            return {
                code: -1,
                message: '调起支付失败: ' + e.message
            }
        }
    },

    /**
     * 确认会员支付成功 (内部调用或回调处理)
     * 注意：由前端在支付成功后调用，或者在支付回调中处理
     */
    async confirmMembershipPayment(ctx, { orderId, transactionId }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        const _ = db.command

        // 1. 查找订单
        // [IMPORTANT] 必须检查 status 是否为 0，防止重复处理
        const orderRes = await db.collection('membership_orders').doc(orderId).get()
        if (orderRes.data.length === 0) {
            return { code: 404, message: '订单不存在' }
        }

        const order = orderRes.data[0]
        if (order.status !== 0) {
            return { code: -1, message: '订单状态已更新，请勿重复操作' }
        }

        // 2. 更新订单状态为已支付 (status=1)
        await db.collection('membership_orders').doc(orderId).update({
            status: 1,
            transaction_id: transactionId,
            paid_at: Date.now()
        })

        // 3. 更新或创建会员记录
        // 策略：设置为 1 年后过期
        // 这里默认设为 1 年后
        const expireDate = Date.now() + 365 * 24 * 60 * 60 * 1000

        const membershipRes = await db.collection('memberships').where({ user_id: order.user_id }).get()

        if (membershipRes.data.length > 0) {
            // 更新现有会员
            await db.collection('memberships').doc(membershipRes.data[0]._id).update({
                status: 'active',
                order_id: orderId,
                expired_at: expireDate,
                updated_at: Date.now()
            })
        } else {
            // 创建新会员
            await db.collection('memberships').add({
                user_id: order.user_id,
                order_id: orderId,
                status: 'active',
                expired_at: expireDate,
                created_at: Date.now(),
                updated_at: Date.now()
            })
        }

        // [NEW] 同步更新 uni-id-users 的 type，增加 'vip' 身份
        const userRes = await db.collection('uni-id-users').doc(order.user_id).get()
        if (userRes.data.length > 0) {
            const user = userRes.data[0]
            let types = Array.isArray(user.type) ? [...user.type] : ['user']
            if (!types.includes('vip')) {
                types.push('vip')
            }
            await db.collection('uni-id-users').doc(order.user_id).update({
                type: types
            })
        }

        // 4. 更新订单状态为已完成业务处理 (status=2)
        await db.collection('membership_orders').doc(orderId).update({
            status: 2
        })

        // [NEW] 处理分红发放逻辑
        if (order.referrer_id) {
            try {
                // [MODIFIED] 只有共建者才发放 10 元奖励
                // 策略：从 city_partners 表中查询状态为 active 的记录，这是最准确的身份判断
                const partnerRes = await db.collection('city_partners').where({
                    user_id: order.referrer_id,
                    status: 'active'
                }).get();

                const isCoBuilder = partnerRes.data.length > 0;

                if (!isCoBuilder) {
                    const referrerRes = await db.collection('uni-id-users').doc(order.referrer_id).field({ nickname: 1 }).get();
                    const referrer = referrerRes.data[0];
                    console.log(`[membership] Skipping reward: Referrer ${order.referrer_id} (${referrer ? referrer.nickname : 'unknown'}) is not an active co_builder in city_partners table`);
                } else {
                    const commissionAmount = 399 * 0.9 * 0.9; // 共建者邀请分红: 399 * 90% * 90%

                    // 4.1 记录分红流水 (业务账)
                    await db.collection('commission_logs').add({
                        user_id: order.referrer_id,
                        from_user_id: order.user_id,
                        amount: commissionAmount,
                        type: 'membership',
                        order_id: orderId,
                        status: 1,
                        created_at: Date.now()
                    });

                    // 4.2 更新钱包 (财务账)
                    let walletRes = await db.collection('user_wallets').where({ user_id: order.referrer_id }).get();
                    let currentBalance = 0;

                    if (walletRes.data.length === 0) {
                        // 初始化钱包
                        await db.collection('user_wallets').add({
                            user_id: order.referrer_id,
                            balance: commissionAmount,
                            frozen_balance: 0,
                            total_earnings: commissionAmount,
                            total_withdrawn: 0,
                            last_update_date: Date.now()
                        });
                        currentBalance = commissionAmount;
                    } else {
                        const walletId = walletRes.data[0]._id;
                        currentBalance = (walletRes.data[0].balance || 0) + commissionAmount;
                        await db.collection('user_wallets').doc(walletId).update({
                            balance: _.inc(commissionAmount),
                            total_earnings: _.inc(commissionAmount),
                            last_update_date: Date.now()
                        });
                    }

                    // 4.3 记入钱包日志
                    await db.collection('user_wallet_logs').add({
                        user_id: order.referrer_id,
                        type: 1, // 收入
                        amount: commissionAmount,
                        balance: currentBalance,
                        reason: 'membership_referral',
                        description: `邀请好友开通会员奖励: ${commissionAmount}元`,
                        created_at: Date.now()
                    });

                    console.log(`[membership] Commission paid: ${commissionAmount} RMB to ${order.referrer_id}`);
                }
            } catch (commissionErr) {
                console.error('[membership] Commission payout failed:', commissionErr);
                // 这里如果失败了不影响主流程（会员已经开通了），可以记入错误日志或后续重试
            }
        }

        return {
            code: 0,
            message: '会员开通成功'
        }
    }
}
