const { authenticate } = require('auth-utils')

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
            const auth = authenticate(this)
            const viewerId = auth ? auth.uid : 'anonymous'
            const isRegisteredUser = !!auth  // 是否为注册用户（非游客）

            if (!activityId) {
                return { code: -1, message: '活动ID不能为空' }
            }

            const today = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''))
            const isShareView = !!referrerId

            // 防止自己给自己增加浏览量和积分
            if (referrerId && referrerId === viewerId) {
                console.log('[share-tracking] 不能给自己增加浏览量和积分')
                referrerId = null
            }

            // 检查今天是否已经记录过（防重）
            const existingView = await db.collection('share_views')
                .where({
                    activity_id: activityId,
                    viewer_id: viewerId,
                    view_date: today
                })
                .limit(1)
                .get()

            if (existingView.data.length > 0) {
                console.log('[share-tracking] 今日已记录过浏览')
                return { code: 0, message: '已记录过' }
            }

            // 记录浏览
            await db.collection('share_views').add({
                activity_id: activityId,
                viewer_id: viewerId,
                referrer_id: referrerId || null,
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

            // 如果是转发浏览，更新转发者的统计
            if (referrerId) {
                const updateData = {
                    total_share_views: dbCmd.inc(1)
                }

                // 重点：如果浏览者是注册用户（非游客），给转发者增加1积分
                if (isRegisteredUser) {
                    updateData.points = dbCmd.inc(1)
                    console.log(`[share-tracking] 注册用户浏览，给转发者 ${referrerId} 增加 1 积分`)
                } else {
                    console.log('[share-tracking] 游客浏览，不增加积分')
                }

                await db.collection('guest_profiles')
                    .where({ _id: referrerId })
                    .update(updateData)
            }

            return {
                code: 0,
                message: '记录成功',
                data: {
                    points_awarded: (referrerId && isRegisteredUser) ? 1 : 0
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
            const auth = authenticate(this)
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
            await db.collection('guest_profiles')
                .where({ _id: referrerId })
                .update({
                    points: dbCmd.inc(pointsToAward),
                    total_share_registrations: dbCmd.inc(1)
                })

            // 更新活动统计
            await db.collection('activity_stats')
                .where({ activity_id: activityId })
                .update({
                    total_registrations: dbCmd.inc(1),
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
                const auth = authenticate(this)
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
