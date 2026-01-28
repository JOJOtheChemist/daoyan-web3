const { authenticate } = require('auth-utils')
const pointsUtils = require('points-utils')

const db = uniCloud.database()

module.exports = {
    /**
     * Change user points (add or deduct)
     * @param {Object} params
     * @param {string} params.userId - User ID (optional if authenticated)
     * @param {number} params.amount - Points to add (positive) or deduct (negative)
     * @param {string} params.reason - Reason code (e.g., 'check_in', 'exchange')
     * @param {string} params.description - Human readable description
     * @param {string} params.relatedId - Related object ID (e.g. activity_id)
     */
    async changePoints({ userId, amount, reason, description, relatedId }) {
        // ... (existing logic) ...
        // Keeping existing logic but adding the new force method below
        let uid = userId
        if (!uid) {
            const auth = this.auth || await authenticate(this)
            if (auth) {
                uid = auth.uid
            }
        }
        if (!uid) {
            return { code: 401, message: '未指定用户且未登录' }
        }

        try {
            const result = await pointsUtils.changePoints(db, {
                userId: uid,
                amount,
                reason,
                description,
                relatedId
            })

            return {
                code: 0,
                message: 'Points updated successfully',
                data: result
            }

        } catch (error) {
            console.error('[points] Transaction failed:', error)
            return { code: -1, message: error.message || '积分更新失败' }
        }
    },

    /**
     * Force change points (Direct DB update, NO transaction)
     * For debugging/admin use when transaction fails
     */
    async forceChangePoints({ userId, amount }) {
        console.log('[points] forceChangePoints called for:', userId, amount)
        if (!userId) return { code: -1, message: 'UserId required' }

        try {
            const db = uniCloud.database()
            const cmd = db.command

            // 1. Check user directly
            const userRes = await db.collection('uni-id-users').doc(userId).get()
            console.log('[points] force check user:', JSON.stringify(userRes))

            if (!userRes.data || userRes.data.length === 0) {
                return { code: -404, message: 'User not found in direct check' }
            }

            const currentScore = userRes.data[0].score || 0
            const newScore = currentScore + amount

            // 2. Direct Update
            await db.collection('uni-id-users').doc(userId).update({
                score: newScore,
                last_score_update_date: Date.now()
            })

            // 3. Log (Best effort)
            await db.collection('user_points_logs').add({
                user_id: userId,
                type: amount > 0 ? 1 : 2,
                amount: Math.abs(amount),
                balance: newScore,
                reason: 'force_admin',
                description: '管理员强制修改',
                created_at: Date.now()
            })

            return {
                code: 0,
                message: 'Force update successful',
                data: { score: newScore }
            }
        } catch (e) {
            console.error('[points] Force update failed:', e)
            return { code: -500, message: 'Force update failed: ' + e.message }
        }
    },

    /**
     * Force change user balance (Direct DB update, NO transaction)
     * amount: Yuan (will be converted to cents for storage if logical, but user might want integer cents directly?)
     * Let's assume input amount is in YUAN (e.g. 100). We store in CENT (10000).
     * Or if we just want simple "840" number, let's treat input as stored value for now to be safe with "840".
     * User said "840元", so let's store 840 (Yuan) as int?
     * Standard is Cents. 840.00 Yuan = 84000 Cents.
     * Let's take the safe route: Input is Yuan. Storage is Cents.
     */
    async forceChangeBalance({ userId, amount }) {
        console.log('[points] forceChangeBalance called for:', userId, amount)
        if (!userId) return { code: -1, message: 'UserId required' }

        try {
            const db = uniCloud.database()
            const cmd = db.command

            // Directly use input amount (No cent conversion as requested by user)
            const amountVal = amount

            // 1. Check/Create Wallet in 'user_wallets' table
            let walletRes = await db.collection('user_wallets').where({ user_id: userId }).get()

            let currentBalance = 0
            if (walletRes.data.length === 0) {
                // Initialize wallet if not exists
                const initData = {
                    user_id: userId,
                    balance: 0,
                    frozen_balance: 0,
                    total_earnings: 0,
                    total_withdrawn: 0,
                    last_update_date: Date.now()
                }
                await db.collection('user_wallets').add(initData)
                currentBalance = 0
                // Re-fetch to get object (optional, or just trust 0)
            } else {
                currentBalance = walletRes.data[0].balance || 0
            }

            const newBalance = currentBalance + amountVal

            const updateData = {
                balance: cmd.inc(amountVal),
                last_update_date: Date.now()
            }
            // If earning (positive), also add to total_earnings
            if (amountVal > 0) {
                updateData.total_earnings = cmd.inc(amountVal)
            }

            await db.collection('user_wallets').where({ user_id: userId }).update(updateData)

            // 3. Log to 'user_wallet_logs'
            try {
                await db.collection('user_wallet_logs').add({
                    user_id: userId,
                    type: amountVal > 0 ? 1 : (amountVal < 0 ? 2 : 3),
                    amount: Math.abs(amountVal),
                    balance: newBalance, // approx
                    reason: 'force_admin_balance',
                    description: `管理员强制修改余额: ${amount}元`,
                    created_at: Date.now()
                })
            } catch (e) {
                console.error('Wallet Log failed', e)
            }

            return {
                code: 0,
                message: 'Force balance update successful (Raw Value)',
                data: { balance: newBalance, balanceRaw: newBalance }
            }
        } catch (e) {
            console.error('[points] Force balance update failed:', e)
            return { code: -500, message: 'Force balance update failed: ' + e.message }
        }
    },

    /**
     * Get debug info (points, logs, etc.)
     * @param {Object} params
     * @param {string} params.userId
     */
    async getDebugInfo({ userId }) {
        if (!userId) {
            return { code: -1, message: 'UserId required' }
        }

        const [userRes, logsRes, viewsRes] = await Promise.all([
            db.collection('uni-id-users').doc(userId).get(),
            db.collection('user_points_logs').where({ user_id: userId }).count(),
            db.collection('share_views').where({ referrer_uni_id: userId }).count()
        ])

        return {
            code: 0,
            data: {
                user: userRes.data[0] || null,
                logsCount: logsRes.total,
                viewsCount: viewsRes.total
            }
        }
    },

    /**
     * Get user points logs
     */
    async getLogs({ page = 1, pageSize = 20 }) {
        const auth = this.auth || await authenticate(this)
        if (!auth) {
            return { code: 401, message: '未登录' }
        }

        const skip = (page - 1) * pageSize

        const [countRes, dataRes] = await Promise.all([
            db.collection('user_points_logs').where({ user_id: auth.uid }).count(),
            db.collection('user_points_logs')
                .where({ user_id: auth.uid })
                .orderBy('created_at', 'desc')
                .skip(skip)
                .limit(pageSize)
                .get()
        ])

        return {
            code: 0,
            data: {
                list: dataRes.data,
                total: countRes.total
            }
        }
    }
}
