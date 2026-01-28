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
        // ... kept for compatibility or reference, but we are using submitGuestApplication for the main flow
        // Or we can deprecate this.
        return { code: -1, message: '请使用提交申请接口' }
    },

    /**
     * 提交嘉宾身份申请
     */
    async submitGuestApplication(ctx, { name, title, bio, proof_images, guest_id }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()

        // Auto-fill from guest_id if provided
        if (guest_id) {
            const guestRes = await db.collection('guest_profiles').doc(guest_id).get()
            if (guestRes.data.length === 0) {
                return { code: -1, message: '嘉宾不存在' }
            }
            const g = guestRes.data[0]
            name = g.name
            title = g.title
            // bio = g.bio // Optional: use existing bio or let user override? Let's use user input if provided, else guest bio.
            if (!bio) bio = g.bio
        }

        if (!name || !title) {
            return { code: -1, message: '请填写姓名和头衔' }
        }

        // Check if pending application exists
        const exists = await db.collection('guest_identity_applications').where({
            user_id: auth.uid,
            status: 0
        }).get()

        if (exists.data.length > 0) {
            return { code: -1, message: '您已有审核中的申请，请耐心等待' }
        }

        const data = {
            user_id: auth.uid,
            name,
            title,
            bio,
            proof_images: proof_images || [],
            status: 0,
            created_at: Date.now()
        }

        if (guest_id) {
            data.guest_id = guest_id
        }

        const res = await db.collection('guest_identity_applications').add(data)

        return {
            code: 0,
            message: '提交申请成功',
            data: res
        }
    },

    /**
     * 获取嘉宾申请列表 (Admin)
     */
    async getGuestApplications(ctx, { status = 0 }) {
        const db = uniCloud.database()
        const match = {}
        if (status !== undefined && status !== null) {
            match.status = status
        }

        const res = await db.collection('guest_identity_applications').aggregate()
            .match(match)
            .lookup({
                from: 'uni-id-users',
                localField: 'user_id',
                foreignField: '_id',
                as: 'user'
            })
            .sort({
                created_at: -1
            })
            .end()

        const list = res.data.map(item => {
            if (item.user && item.user.length > 0) {
                const u = item.user[0]
                item.user = {
                    nickname: u.nickname,
                    avatar: u.avatar,
                    _id: u._id
                }
            } else {
                item.user = {}
            }
            return item
        })

        return {
            code: 0,
            data: list
        }
    },

    /**
     * 审核嘉宾申请
     */
    async auditGuestApplication(ctx, { id, status, remark }) {
        const auth = ctx.auth || await authenticate(ctx)
        const db = uniCloud.database()
        const dbCmd = db.command

        if (![1, 2].includes(status)) {
            return { code: -1, message: '无效的状态' }
        }

        const appRes = await db.collection('guest_identity_applications').doc(id).get()
        if (appRes.data.length === 0) {
            return { code: 404, message: '申请不存在' }
        }
        const app = appRes.data[0]

        await db.collection('guest_identity_applications').doc(id).update({
            status,
            audit_remark: remark,
            audit_time: Date.now()
        })

        if (status === 1) {
            // Approved
            if (app.guest_id) {
                // Claiming Existing - Sync guest profile data to user
                const guestRes = await db.collection('guest_profiles').doc(app.guest_id).get()
                if (guestRes.data.length > 0) {
                    const guest = guestRes.data[0]
                    const updateData = {
                        guest_id: app.guest_id,
                        type: dbCmd.addToSet('guest')
                    }

                    // Sync avatar if guest has one
                    if (guest.avatar) {
                        updateData.avatar = guest.avatar
                    }

                    // Sync nickname to guest name
                    if (guest.name) {
                        updateData.nickname = guest.name
                    }

                    // Optionally sync bio
                    if (guest.bio) {
                        updateData.bio = guest.bio
                    }

                    await db.collection('uni-id-users').doc(app.user_id).update(updateData)
                } else {
                    // Guest profile not found, just bind guest_id
                    await db.collection('uni-id-users').doc(app.user_id).update({
                        guest_id: app.guest_id,
                        type: dbCmd.addToSet('guest')
                    })
                }
            } else {
                // Creating New
                await db.collection('uni-id-users').doc(app.user_id).update({
                    type: dbCmd.addToSet('guest')
                })

                await db.collection('guest_profiles').add({
                    name: app.name,
                    title: app.title,
                    bio: app.bio,
                    type: ['guest'],
                    created_at: Date.now(),
                    owner_user_id: app.user_id
                })
            }
        }

        return {
            code: 0,
            message: '审核完成'
        }
    }
}
