// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
    _before: function () {
        // 鉴权检查
        if (!this.getUniIdToken()) {
            throw new Error('请先登录')
        }
    },

    /**
     * 获取当前用户信息
     */
    async getMyProfile() {
        const uid = this.getUniIdToken().uid
        const db = uniCloud.database()

        const userInfo = await db.collection('uni-id-users')
            .doc(uid)
            .field({
                '_id': true,
                'nickname': true,
                'avatar_file': true,
                'role': true,
                'points': true,
                'vip_level': true,
                'mobile': true,
                'email': true
            })
            .get()

        if (userInfo.data.length === 0) {
            return {
                code: -1,
                message: '用户不存在'
            }
        }

        return {
            code: 0,
            data: userInfo.data[0]
        }
    },

    /**
     * 更新用户资料
     * @param {Object} data - 更新的数据
     */
    async updateProfile({ nickname, avatar_file } = {}) {
        const uid = this.getUniIdToken().uid
        const db = uniCloud.database()

        const updateData = {}
        if (nickname) updateData.nickname = nickname
        if (avatar_file) updateData.avatar_file = avatar_file

        if (Object.keys(updateData).length === 0) {
            return {
                code: -1,
                message: '没有需要更新的数据'
            }
        }

        await db.collection('uni-id-users')
            .doc(uid)
            .update(updateData)

        return {
            code: 0,
            message: '更新成功'
        }
    },

    /**
     * 获取我的订单列表
     */
    async getMyOrders() {
        const uid = this.getUniIdToken().uid
        const db = uniCloud.database()

        const orders = await db.collection('orders')
            .where({
                user_id: uid
            })
            .orderBy('created_at', 'desc')
            .get()

        return {
            code: 0,
            data: orders.data
        }
    }
}
