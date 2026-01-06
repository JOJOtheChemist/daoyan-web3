module.exports = {
    /**
     * Change user points (add or deduct)
     * @param {Object} db - Database instance (uniCloud.database())
     * @param {Object} params
     * @param {string} params.userId - User ID
     * @param {number} params.amount - Points to add (positive) or deduct (negative)
     * @param {string} params.reason - Reason code (e.g., 'check_in', 'exchange')
     * @param {string} params.description - Human readable description
     * @param {string} params.relatedId - Related object ID (e.g. activity_id)
     */
    async changePoints(db, { userId, amount, reason, description, relatedId }) {
        console.log('[points-utils] changePoints called with:', { userId, amount, reason, description, relatedId })

        if (!userId) {
            throw new Error('UserId is required for changePoints')
        }
        if (!amount || amount === 0) {
            throw new Error('Amount cannot be 0')
        }

        // Debug: Check if user exists BEFORE transaction
        console.log(`[points-utils] Checking existence of userId: "${userId}" (type: ${typeof userId})`)
        const checkRes = await db.collection('uni-id-users').doc(userId).get()
        console.log('[points-utils] Pre-check result:', JSON.stringify(checkRes))
        if (!checkRes.data || checkRes.data.length === 0) {
            console.error('[points-utils] Pre-check failed: User doesn\'t exist or ID is wrong.')
        }

        const dbCmd = db.command
        const transaction = await db.startTransaction()

        try {
            // 1. Get current user score
            const userRes = await transaction.collection('uni-id-users').doc(userId).get()

            console.log('[points-utils] userRes full:', JSON.stringify(userRes))

            if (!userRes.data || userRes.data.length === 0) {
                console.error('[points-utils] User not found or empty data:', userRes)
                throw new Error('User not found')
            }

            const currentUser = userRes.data[0]

            if (!currentUser) {
                console.error('[points-utils] userRes.data has length but currentUser is undefined. userRes.data:', JSON.stringify(userRes.data))
                throw new Error('User data is invalid (element is undefined)')
            }

            console.log('[points-utils] Current user found:', currentUser._id)
            const currentScore = (currentUser && typeof currentUser.score === 'number') ? currentUser.score : 0
            const newScore = currentScore + amount

            if (newScore < 0) {
                // You might want to allow negative balance or throw error. 
                // Assuming strict positive balance for points:
                throw new Error('Insufficient points')
            }

            // 2. Update user score
            await transaction.collection('uni-id-users').doc(userId).update({
                score: newScore,
                last_score_update_date: Date.now()
            })

            // 3. Create log
            await transaction.collection('user_points_logs').add({
                user_id: userId,
                type: amount > 0 ? 1 : 2,
                amount: Math.abs(amount),
                balance: newScore,
                reason: reason || 'other',
                description: description || (amount > 0 ? '获得积分' : '消费积分'),
                related_id: relatedId,
                created_at: Date.now()
            })

            await transaction.commit()

            console.log(`[points-utils] Points changed for ${userId}: ${amount > 0 ? '+' : ''}${amount}. New balance: ${newScore}`)


            return {
                success: true,
                score: newScore,
                change: amount
            }

        } catch (error) {
            await transaction.rollback()
            console.error('[points-utils] Transaction failed:', error)
            throw error // Re-throw to caller
        }
    },

    /**
     * Force change user points (Direct DB update, NO transaction)
     * To be used when transaction fails or for admin overrides
     */
    async forceChangePoints(db, { userId, amount, reason, description, relatedId }) {
        if (!userId) throw new Error('UserId is required')

        console.log('[points-utils] Force changing points for:', userId)

        try {
            // 1. Get current score directly
            const userRes = await db.collection('uni-id-users').doc(userId).get()

            if (!userRes.data || userRes.data.length === 0) {
                console.error('[points-utils] Force check failed: User not found')
                // Decide if we want to throw or just return failure
                throw new Error('User not found')
            }

            const currentUser = userRes.data[0]
            const currentScore = (currentUser && typeof currentUser.score === 'number') ? currentUser.score : 0
            const newScore = currentScore + amount

            // 2. Direct Update
            await db.collection('uni-id-users').doc(userId).update({
                score: newScore,
                last_score_update_date: Date.now()
            })

            // 3. Create Log (Best Effort)
            try {
                await db.collection('user_points_logs').add({
                    user_id: userId,
                    type: amount > 0 ? 1 : 2,
                    amount: Math.abs(amount),
                    balance: newScore,
                    reason: reason || 'force_update',
                    description: description || '强制变更积分',
                    related_id: relatedId,
                    created_at: Date.now()
                })
            } catch (logErr) {
                console.error('[points-utils] Failed to write log in force mode:', logErr)
            }

            return {
                success: true,
                score: newScore,
                change: amount
            }

        } catch (e) {
            console.error('[points-utils] Force update failed:', e)
            throw e
        }
    }
}
