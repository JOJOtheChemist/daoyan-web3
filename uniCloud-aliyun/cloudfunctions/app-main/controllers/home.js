module.exports = {
    /**
     * 获取首页聚合数据
     * @returns {Object} 包含Banner、精选嘉宾、热门活动等
     */
    async getHomeData() {
        const db = uniCloud.database()
        const _ = db.command
        const now = Date.now()

        // 1. 获取 "正在开始" (Active) 的活动
        // 条件：无 status 限制，仅 end_date > now 或 end_date 为空
        // 排序：按开始时间正序 (Soonest start / Ongoing oldest)
        const activeWhere = db.command.or([
            { end_date: _.gt(now) },
            { end_date: _.eq(null) },
            { end_date: _.eq("") }
        ])

        let finalActivities = []

        try {
            const activeRes = await db.collection('activities')
                .where(activeWhere)
                .orderBy('start_date', 'asc')
                .limit(6)
                .get()

            finalActivities = activeRes.data || []
        } catch (e) {
            console.error('Active activities query failed:', e)
        }

        // 2. 补充 "已结束" (Past) 的活动
        if (finalActivities.length < 6) {
            const limit = 6 - finalActivities.length
            // 条件：无 status 限制，必须 end_date <= now
            const pastWhere = {
                end_date: _.lte(now)
            }

            try {
                const pastRes = await db.collection('activities')
                    .where(pastWhere)
                    .orderBy('start_date', 'desc') // 越晚开始（即离现在越近的过去）越靠前
                    .limit(limit)
                    .get()

                finalActivities = [...finalActivities, ...(pastRes.data || [])]
            } catch (e) {
                console.error('Past activities query failed:', e)
            }
        }

        const activities = { data: finalActivities }

        // 获取精选嘉宾 (type数组包含'guest')
        const guests = await db.collection('guest_profiles')
            .where({
                type: 'guest'
            })
            .orderBy('order', 'desc')
            .limit(10)
            .get()

        // 获取导师/专家 (type数组包含'expert'或'mentor')
        const mentors = await db.collection('guest_profiles')
            .where(
                _.or([
                    { type: 'expert' },
                    { type: 'mentor' }
                ])
            )
            .orderBy('order', 'desc')
            .limit(10)
            .get()

        // 获取核心团队 (type数组包含'core_team')
        const coreTeam = await db.collection('guest_profiles')
            .where({
                type: 'core_team'
            })
            .orderBy('order', 'desc')
            .limit(8)
            .get()

        // 获取合作伙伴 (Logos)
        const partners = await db.collection('partners')
            .orderBy('order', 'desc')
            .limit(12)
            .get()

        // 获取首页Banner配置
        let banner = null
        try {
            const bannerRes = await db.collection('home_banners')
                .where({
                    status: 'active'
                })
                .orderBy('created_at', 'desc') // Get latest uploaded
                .limit(1)
                .get()

            if (bannerRes.data && bannerRes.data.length > 0) {
                banner = bannerRes.data[0]
            }
        } catch (e) {
            console.error('Home banner query failed:', e)
        }

        return {
            code: 0,
            debug_time: new Date().toISOString(), // Debug: Check if code is updated
            data: {
                activities: activities.data,
                guests: guests.data,
                mentors: mentors.data,
                coreTeam: coreTeam.data,
                partners: partners.data,
                banner: banner
            }
        }
    }
}
