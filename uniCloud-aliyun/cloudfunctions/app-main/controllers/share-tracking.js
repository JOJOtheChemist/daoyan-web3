const { authenticate } = require('auth-utils')
const pointsUtils = require('points-utils')

const db = uniCloud.database()
const dbCmd = db.command

/**
 * 转发追踪与积分系统
 */
module.exports = {
    /**
     * 记录活动浏览（区分普通浏览和转发浏览）
     * 注册用户通过转发链接浏览时，给转发者+1积分
     */
    async recordActivityView({ activityId, referrerId }) {
        try {
            const auth = this.auth || await authenticate(this)
            const currentUserId = auth ? auth.uid : null
            const isRegisteredUser = !!auth

            if (!activityId) {
                return { code: -1, message: '活动ID不能为空' }
            }

            const today = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''))
            const isShareView = !!referrerId

            // 查询当前浏览者的完整信息（uni_id + guest_id）
            let viewerUniId = currentUserId || 'anonymous'
            let viewerGuestId = null

            if (currentUserId) {
                const viewerRes = await db.collection('uni-id-users')
                    .doc(currentUserId)
                    .field({ guest_id: true })
                    .get()

                if (viewerRes.data.length > 0 && viewerRes.data[0].guest_id) {
                    viewerGuestId = viewerRes.data[0].guest_id
                }
            }

            // 查询转发者的完整信息（uni_id + guest_id）
            let referrerUniId = null
            let referrerGuestId = null

            if (referrerId) {
                const referrerRes = await db.collection('uni-id-users')
                    .doc(referrerId)
                    .field({ guest_id: true })
                    .get()

                if (referrerRes.data.length > 0) {
                    referrerUniId = referrerId
                    if (referrerRes.data[0].guest_id) {
                        referrerGuestId = referrerRes.data[0].guest_id
                    }
                } else {
                    console.error(`[share-tracking] 转发者ID ${referrerId} 在uni-id-users中不存在`)
                    return { code: -1, message: '转发者信息不存在' }
                }
            }

            // 检查今天是否已经记录过（防重）
            const existingView = await db.collection('share_views')
                .where({
                    activity_id: activityId,
                    viewer_uni_id: viewerUniId,
                    view_date: today
                })
                .limit(1)
                .get()

            if (existingView.data.length > 0) {
                console.log('[share-tracking] 今日已记录过浏览')
                return { code: 0, message: '已记录过' }
            }

            // 记录浏览（四个ID字段）
            await db.collection('share_views').add({
                activity_id: activityId,
                viewer_uni_id: viewerUniId,
                viewer_guest_id: viewerGuestId,
                referrer_uni_id: referrerUniId,
                referrer_guest_id: referrerGuestId,
                is_share_view: isShareView,
                view_date: today,
                created_at: Date.now()
            })

            // 更新活动统计
            const stats = await db.collection('activity_stats')
                .where({ activity_id: activityId })
                .get()

            if (stats.data.length === 0) {
                // 创建统计记录
                await db.collection('activity_stats').add({
                    activity_id: activityId,
                    total_views: 1,
                    share_views: isShareView ? 1 : 0,
                    total_registrations: 0,
                    share_registrations: 0,
                    unique_viewers: 1,
                    created_at: Date.now(),
                    updated_at: Date.now()
                })
            } else {
                // 更新统计记录
                const updateData = {
                    total_views: dbCmd.inc(1),
                    updated_at: Date.now()
                }
                if (isShareView) {
                    updateData.share_views = dbCmd.inc(1)
                }
                await db.collection('activity_stats')
                    .doc(stats.data[0]._id)
                    .update(updateData)
            }

            // 如果是转发浏览，更新转发者的统计并发放积分
            if (referrerUniId) {
                console.log('===== [share-tracking] 开始处理转发积分 =====')
                console.log(`[share-tracking] referrerUniId: ${referrerUniId}`)
                console.log(`[share-tracking] referrerGuestId: ${referrerGuestId}`)
                console.log(`[share-tracking] viewerUniId: ${viewerUniId}`)
                console.log(`[share-tracking] activityId: ${activityId}`)

                // =========================================================
                // INLINE FORCE ADD POINTS (Avoiding module dependency issues)
                // =========================================================
                console.log('===== [share-tracking] 开始 INLINE 强制积分发放 =====')
                try {
                    // 1. Get current score
                    const uRes = await db.collection('uni-id-users').doc(referrerUniId).get()
                    if (uRes.data && uRes.data.length > 0) {
                        const curScore = uRes.data[0].score || 0
                        const newScore = curScore + 1

                        // 2. Direct Update User
                        await db.collection('uni-id-users').doc(referrerUniId).update({
                            score: newScore,
                            last_score_update_date: Date.now()
                        })

                        // 3. Direct Add Log
                        await db.collection('user_points_logs').add({
                            user_id: referrerUniId,
                            type: 1,
                            amount: 1,
                            balance: newScore,
                            reason: 'share_view_reward',
                            description: '分享活动获得浏览(INLINE)',
                            related_id: activityId,
                            created_at: Date.now()
                        })

                        console.log(`[share-tracking] ✅ INLINE 积分发放成功！新积分: ${newScore}`)
                    } else {
                        console.error('[share-tracking] ❌ INLINE 找不到用户:', referrerUniId)
                    }
                } catch (inlineErr) {
                    console.error('[share-tracking] ❌ INLINE 积分发放暴毙:', inlineErr)
                }
                // =========================================================

                // 如果转发者有guest_id，更新guest_profiles统计
                if (referrerGuestId) {
                    const updateData = {
                        total_share_views: dbCmd.inc(1)
                    }
                    await db.collection('guest_profiles')
                        .where({ _id: referrerGuestId })
                        .update(updateData)
                }

                console.log('===== [share-tracking] 转发积分处理完成 =====')
            }

            return {
                code: 0,
                message: '记录成功',
                data: {
                    points_awarded: (referrerUniId && isRegisteredUser) ? 1 : 0
                }
            }
        } catch (error) {
            console.error('[share-tracking] 记录浏览失败:', error)
            return { code: -1, message: error.message }
        }
    },

    /**
     * 记录转发带来的报名并增加积分
     */
    async recordShareRegistration({ activityId, referrerId, registrationId }) {
        try {
            const auth = this.auth || await authenticate(this)
            if (!auth) {
                return { code: 401, message: '未登录' }
            }

            const registrantId = auth.uid

            if (!activityId || !referrerId || !registrationId) {
                return { code: -1, message: '参数不完整' }
            }

            // 不能给自己增加积分
            if (referrerId === registrantId) {
                console.log('[share-tracking] 不能给自己增加积分')
                return { code: 0, message: '报名成功' }
            }

            // 检查是否已经记录过（防重）
            const existing = await db.collection('share_registrations')
                .where({
                    referrer_id: referrerId,
                    registrant_id: registrantId,
                    activity_id: activityId
                })
                .limit(1)
                .get()

            if (existing.data.length > 0) {
                console.log('[share-tracking] 该报名已奖励过积分')
                return { code: 0, message: '已记录过' }
            }

            const pointsToAward = 1

            // 记录转发报名
            await db.collection('share_registrations').add({
                referrer_id: referrerId,
                registrant_id: registrantId,
                activity_id: activityId,
                registration_id: registrationId,
                points_awarded: pointsToAward,
                created_at: Date.now()
            })

            // 给转发者增加积分
            try {
                await pointsUtils.changePoints(db, {
                    userId: referrerId,
                    amount: pointsToAward,
                    reason: 'share_registration_reward',
                    description: '分享活动获得报名',
                    relatedId: activityId
                })
            } catch (err) {
                console.error('[share-tracking] 报名积分发放失败', err)
            }

            // 更新 guest_profiles 统计 (不含积分, 积分走 user table)
            await db.collection('guest_profiles')
                .where({ _id: referrerId })
                .update({
                    total_share_registrations: dbCmd.inc(1)
                })

            // 更新活动统计 (只更新分享报名数，总报名数由 order-center 处理)
            await db.collection('activity_stats')
                .where({ activity_id: activityId })
                .update({
                    share_registrations: dbCmd.inc(1),
                    updated_at: Date.now()
                })

            console.log(`[share-tracking] 转发报名成功，给 ${referrerId} 增加 ${pointsToAward} 积分`)

            return {
                code: 0,
                message: '积分已奖励',
                data: {
                    points_awarded: pointsToAward
                }
            }
        } catch (error) {
            console.error('[share-tracking] 记录转发报名失败:', error)
            return { code: -1, message: error.message }
        }
    },

    /**
     * 获取用户的转发统计数据
     */
    async getUserShareStats({ userId }) {
        try {
            if (!userId) {
                const auth = this.auth || await authenticate(this)
                if (!auth) {
                    return { code: 401, message: '未登录' }
                }
                userId = auth.uid
            }

            // 获取用户资料中的统计数据
            const profile = await db.collection('guest_profiles')
                .where({ _id: userId })
                .field({
                    points: true,
                    total_share_views: true,
                    total_share_registrations: true
                })
                .get()

            if (profile.data.length === 0) {
                return {
                    code: 0,
                    data: {
                        points: 0,
                        total_share_views: 0,
                        total_share_registrations: 0
                    }
                }
            }

            const data = profile.data[0]

            return {
                code: 0,
                data: {
                    points: data.points || 0,
                    total_share_views: data.total_share_views || 0,
                    total_share_registrations: data.total_share_registrations || 0
                }
            }
        } catch (error) {
            console.error('[share-tracking] 获取用户统计失败:', error)
            return { code: -1, message: error.message }
        }
    },

    /**
     * 获取活动的转发统计数据
     */
    async getActivityShareStats({ activityId }) {
        try {
            if (!activityId) {
                return { code: -1, message: '活动ID不能为空' }
            }

            const stats = await db.collection('activity_stats')
                .where({ activity_id: activityId })
                .get()

            if (stats.data.length === 0) {
                return {
                    code: 0,
                    data: {
                        total_views: 0,
                        share_views: 0,
                        total_registrations: 0,
                        share_registrations: 0,
                        unique_viewers: 0
                    }
                }
            }

            const data = stats.data[0]

            return {
                code: 0,
                data: {
                    total_views: data.total_views || 0,
                    share_views: data.share_views || 0,
                    total_registrations: data.total_registrations || 0,
                    share_registrations: data.share_registrations || 0,
                    unique_viewers: data.unique_viewers || 0
                }
            }
        } catch (error) {
            console.error('[share-tracking] 获取活动统计失败:', error)
            return { code: -1, message: error.message }
        }
    }
}
