// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
    _before: function () {
        // 无需鉴权，允许匿名提交
    },

    /**
     * 提交共创合作申请
     * @param {Object} data - 申请数据
     */
    async submitCoCreationApp({
        contact_name,
        contact_info,
        description_raw,
        description_ai,
        resources,
        time_range,
        images
    }) {
        // 参数校验
        if (!contact_name || !contact_info || !description_raw) {
            return {
                code: -1,
                message: '请填写必填项'
            }
        }

        const db = uniCloud.database()

        // 获取当前登录用户ID（如果已登录）
        const token = this.getUniIdToken()
        const user_id = token ? token.uid : ''

        const appData = {
            user_id,
            contact_name,
            contact_info,
            description_raw,
            description_ai: description_ai || '',
            resources: resources || '',
            time_range: time_range || '',
            images: images || [],
            status: 0, // 待审核
            created_at: Date.now()
        }

        const result = await db.collection('co_creation_applications').add(appData)

        return {
            code: 0,
            message: '提交成功',
            data: {
                id: result.id
            }
        }
    },

    /**
     * 提交城市主理人申请
     * @param {Object} data - 申请数据
     */
    async submitCityPartnerApp({
        contact_name,
        contact_info,
        city,
        resources,
        plan,
        images
    }) {
        // 参数校验
        if (!contact_name || !contact_info || !city || !resources) {
            return {
                code: -1,
                message: '请填写必填项'
            }
        }

        const db = uniCloud.database()

        // 获取当前登录用户ID（如果已登录）
        const token = this.getUniIdToken()
        const user_id = token ? token.uid : ''

        const appData = {
            user_id,
            contact_name,
            contact_info,
            city,
            resources,
            plan: plan || '',
            images: images || [],
            status: 0, // 待审核
            created_at: Date.now()
        }

        const result = await db.collection('city_partner_applications').add(appData)

        return {
            code: 0,
            message: '提交成功',
            data: {
                id: result.id
            }
        }
    }
}
