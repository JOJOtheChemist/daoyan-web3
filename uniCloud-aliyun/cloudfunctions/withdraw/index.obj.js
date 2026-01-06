const { authenticate } = require('auth-utils')

module.exports = {
    _before: function () {
        // General preprocessing if needed
    },

    /**
     * 申请提现
     * @param {number} amount - 提现金额 (分)
     * @param {string} payment_qrcode - 收款码URL
     */
    async applyWithdraw({ amount, payment_qrcode }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }

        if (!amount || amount <= 0) return { code: -1, message: '提现金额必须大于0' }
        if (!payment_qrcode) return { code: -1, message: '请上传收款码' }

        const db = uniCloud.database()
        const dbCmd = db.command

        try {
            // 1. 获取用户钱包
            const walletRes = await db.collection('user_wallets').where({ user_id: auth.uid }).get()
            if (walletRes.data.length === 0) return { code: -1, message: '钱包未初始化' }

            const wallet = walletRes.data[0]
            console.log('[withdraw] 当前钱包状态:', wallet)
            if (wallet.balance < amount) return { code: -1, message: '余额不足 (当前: ' + wallet.balance + ')' }

            // 2. 事务操作：扣除余额，增加冻结，创建记录
            const transaction = await db.startTransaction()
            try {
                // 扣除余额，增加冻结
                await transaction.collection('user_wallets').doc(wallet._id).update({
                    balance: dbCmd.inc(-amount),
                    frozen_balance: dbCmd.inc(amount),
                    last_update_date: Date.now()
                })

                // 创建提现记录
                const withdrawRes = await transaction.collection('withdraw_applications').add({
                    user_id: auth.uid,
                    amount,
                    payment_qrcode,
                    status: 0,
                    request_date: Date.now(),
                    current_balance: wallet.balance
                })

                // 记录流水
                await transaction.collection('user_wallet_logs').add({
                    user_id: auth.uid,
                    type: 2, // 支出/提现
                    amount: amount,
                    balance: wallet.balance - amount,
                    reason: 'withdraw_apply',
                    description: `申请提现: ${amount}元`,
                    related_id: withdrawRes.id,
                    created_at: Date.now()
                })

                await transaction.commit()
                console.log('[withdraw] 提现申请提交成功:', withdrawRes.id)

                return {
                    code: 0,
                    message: '提现申请已提交',
                    data: { id: withdrawRes.id }
                }
            } catch (e) {
                await transaction.rollback()
                throw e
            }
        } catch (e) {
            console.error('[withdraw] applyWithdraw error:', e)
            return { code: -500, message: '提交失败: ' + e.message }
        }
    },

    async getWithdrawRequests({ status }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()

        // 只要登录即可访问 (由前端决定是否显示入口)
        const userRes = await db.collection('uni-id-users').doc(auth.uid).get()
        if (userRes.data.length === 0) return { code: 401, message: '认证失败' }

        try {
            const queryStatus = parseInt(status)
            console.log(`[withdraw] Querying requests. Status param: ${status}, queryStatus: ${queryStatus}`)

            let query = db.collection('withdraw_applications')
            // 如果 status 是 -1，查询全部 (用于调试)
            if (queryStatus !== -1) {
                query = query.where({
                    status: db.command.in([queryStatus, queryStatus.toString()])
                })
            }

            const requestsRes = await query.orderBy('request_date', 'desc').get()

            console.log(`[withdraw] Query Result: found ${requestsRes.data.length} records. Raw data sample:`, requestsRes.data.slice(0, 1))

            if (!requestsRes.data || requestsRes.data.length === 0) {
                return { code: 0, data: [] }
            }

            // 获取用户信息
            const userIds = requestsRes.data.map(r => r.user_id)
            const usersRes = await db.collection('uni-id-users').where({
                _id: db.command.in(userIds)
            }).get()

            const userMap = {}
            if (usersRes.data) {
                usersRes.data.forEach(u => {
                    userMap[u._id] = u
                })
            }

            const list = requestsRes.data.map(item => {
                const user = userMap[item.user_id]
                return {
                    ...item,
                    user: user ? {
                        nickname: user.nickname,
                        avatar: user.avatar
                    } : {
                        nickname: '未知用户 (' + item.user_id.substring(0, 6) + ')',
                        avatar: ''
                    }
                }
            })

            return {
                code: 0,
                data: list
            }
        } catch (e) {
            console.error('[withdraw] getWithdrawRequests error:', e)
            return { code: -500, message: '获取失败: ' + e.message }
        }
    },

    async auditWithdraw({ id, status, remark }) {
        const auth = authenticate(this)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()

        // 只要登录即可操作
        const userRes = await db.collection('uni-id-users').doc(auth.uid).get()
        if (userRes.data.length === 0) return { code: 401, message: '认证失败' }

        if (![1, 2].includes(status)) return { code: -1, message: '无效的状态' }

        const dbCmd = db.command

        try {
            const withdrawRes = await db.collection('withdraw_applications').doc(id).get()
            if (withdrawRes.data.length === 0) return { code: -404, message: '记录未找到' }

            const application = withdrawRes.data[0]
            if (Number(application.status) !== 0) return { code: -1, message: '已处理，不可修改' }

            // 先获取用户钱包ID (阿里云事务不支持在事务内进行 find 操作)
            const walletRes = await db.collection('user_wallets').where({ user_id: application.user_id }).get()
            if (walletRes.data.length === 0) return { code: -404, message: '用户钱包未找到' }

            const wallet = walletRes.data[0]
            const walletId = wallet._id

            if (!walletId || typeof walletId !== 'string') {
                return { code: -500, message: '钱包ID无效' }
            }

            const amount = Number(application.amount)
            if (isNaN(amount) || amount <= 0) {
                return { code: -500, message: '提现金额无效' }
            }

            console.log('[auditWithdraw] Starting transaction. WalletID:', walletId, 'AppID:', id, 'Amount:', amount, 'Status:', status)

            const transaction = await db.startTransaction()
            try {

                if (status === 1) {
                    // 通过：减少冻结，增加累计提现
                    await transaction.collection('user_wallets').doc(walletId).update({
                        frozen_balance: dbCmd.inc(-amount),
                        total_withdrawn: dbCmd.inc(amount),
                        last_update_date: Date.now()
                    })
                } else {
                    // 驳回：减少冻结，退回余额
                    await transaction.collection('user_wallets').doc(walletId).update({
                        balance: dbCmd.inc(amount),
                        frozen_balance: dbCmd.inc(-amount),
                        last_update_date: Date.now()
                    })

                    // 记录流水 (退回)
                    await transaction.collection('user_wallet_logs').add({
                        user_id: application.user_id,
                        type: 1, // 收入 (退回)
                        amount: amount,
                        reason: 'withdraw_rejected',
                        description: `提现驳回退回: ${amount}元`,
                        related_id: id,
                        created_at: Date.now()
                    })
                }

                // 更新记录
                await transaction.collection('withdraw_applications').doc(id).update({
                    status,
                    audit_remark: remark || '',
                    audit_date: Date.now()
                })

                await transaction.commit()
                return { code: 0, message: '操作成功' }
            } catch (e) {
                await transaction.rollback()
                throw e
            }
        } catch (e) {
            console.error('[withdraw] auditWithdraw error:', e)
            return { code: -500, message: '处理失败: ' + e.message }
        }
    }
}
