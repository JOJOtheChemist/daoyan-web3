const { authenticate } = require('../utils/auth')

module.exports = {
    /**
     * 获取可认领的嘉宾身份列表
     */
    async getAvailableGuests(ctx) {
        const db = uniCloud.database()
        // 获取已被领用的 ID 列表
        const users = await db.collection('uni-id-users').where({
            guest_id: db.command.exists(true)
        }).field({ guest_id: 1 }).get()

        const claimedIds = users.data.map(u => u.guest_id)

        // 获取未被领用的嘉宾
        const guests = await db.collection('guest_profiles')
            .where({
                _id: db.command.nin(claimedIds)
            })
            .orderBy('order', 'desc')
            .get()

        return {
            code: 0,
            data: guests.data
        }
    },

    /**
     * 认领身份
     */
    async claimGuest(ctx, { guestId }) {
        const auth = authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }
        if (!guestId) return { code: -1, message: '请选择要认领的身份' }

        const db = uniCloud.database()

        // 检查身份是否已被领用
        const check = await db.collection('uni-id-users').where({
            guest_id: guestId
        }).get()

        if (check.data.length > 0) {
            return { code: -1, message: '该身份已被其他用户认领' }
        }

        // 获取嘉宾资料
        const guestRes = await db.collection('guest_profiles').doc(guestId).get()
        if (guestRes.data.length === 0) {
            return { code: -1, message: '嘉宾身份不存在' }
        }

        const guestData = guestRes.data[0]

        // 更新用户信息，同时同步基础字段（昵称、头像）
        await db.collection('uni-id-users').doc(auth.uid).update({
            guest_id: guestId,
            nickname: guestData.name,
            avatar: guestData.avatar
        })

        return {
            code: 0,
            message: '认领成功',
            data: {
                nickname: guestData.name,
                avatar: guestData.avatar
            }
        }
    }
}
