module.exports = {
    /**
     * 获取首页聚合数据
     * @returns {Object} 包含Banner、精选嘉宾、热门活动等
     */
    async getHomeData() {
        const db = uniCloud.database()
        const _ = db.command

        // 获取热门活动 (状态=1 报名中 或 状态=3 已结束)
        const activities = await db.collection('activities')
            .where({
                status: _.in([1, 3])
            })
            .orderBy('start_date', 'desc')
            .limit(6)
            .get()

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

        return {
            code: 0,
            data: {
                activities: activities.data,
                guests: guests.data,
                mentors: mentors.data,
                coreTeam: coreTeam.data,
                partners: partners.data
            }
        }
    }
}
