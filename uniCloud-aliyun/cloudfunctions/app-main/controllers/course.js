module.exports = {
    /**
     * 获取课程列表
     */
    async getCourses() {
        const db = uniCloud.database()

        const result = await db.collection('courses')
            .orderBy('order', 'desc')
            .orderBy('created_at', 'desc')
            .get()

        return {
            code: 0,
            data: result.data
        }
    },

    /**
     * 云端初始化/重置课程数据
     */
    async cloudSeedCourses() {
        const db = uniCloud.database()
        const _ = db.command

        const courses = [
            {
                title: "AI绘画从入门到精通",
                description: "Echo | 24节录播课",
                cover_style: "mj-grad",
                price_text: "会员免费",
                price_type: "free",
                price_value: 0,
                action_text: "学习",
                order: 100
            },
            {
                title: "Agent开发实战训练营",
                description: "Jack | 16节直播+实战",
                cover_style: "sd-grad",
                price_text: "200积分",
                price_type: "points",
                price_value: 200,
                action_text: "兑换",
                order: 95
            },
            {
                title: "Prompt工程师养成计划",
                description: "Linda | 12节录播+作业",
                cover_style: "gpt-grad",
                price_text: "¥299",
                price_type: "cash",
                price_value: 299,
                action_text: "购买",
                order: 90
            },
            {
                title: "AI产品设计方法论",
                description: "Sarah | 20节录播",
                cover_style: "notion-grad",
                price_text: "会员免费",
                price_type: "free",
                price_value: 0,
                action_text: "学习",
                order: 85
            }
        ]

        try {
            // 清空并重新插入
            await db.collection('courses').where({ _id: _.exists(true) }).remove()
            const res = await db.collection('courses').add(courses)

            return {
                code: 0,
                message: '云端课程数据重置成功',
                count: courses.length
            }
        } catch (e) {
            console.error('Cloud Seed Courses Error:', e)
            return {
                code: -1,
                message: '云端同步异常: ' + e.message
            }
        }
    }
}
