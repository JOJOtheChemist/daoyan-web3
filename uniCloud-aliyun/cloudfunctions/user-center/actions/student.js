const { authenticate } = require('../utils/auth')

module.exports = {
    /**
     * 申请学生身份
     */
    async applyStudentStatus(ctx, { studentIdImage, contact }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }
        if (!studentIdImage) return { code: -1, message: '请上传学生证照片' }

        const db = uniCloud.database()

        // 检查是否已有待审核的申请
        const existing = await db.collection('student_applications')
            .where({
                user_id: auth.uid,
                status: 0
            })
            .count()

        if (existing.total > 0) {
            return { code: -1, message: '您已有申请在审核中，请勿重复提交' }
        }

        const res = await db.collection('student_applications').add({
            user_id: auth.uid,
            student_id_image: studentIdImage,
            contact: contact,
            status: 0,
            apply_date: Date.now()
        })

        return {
            code: 0,
            message: '申请已提交，请等待审核',
            data: { id: res.id }
        }
    },

    /**
     * 获取学生身份状态
     */
    async getStudentStatus(ctx) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()

        // 获取最新的申请记录
        const applyRes = await db.collection('student_applications')
            .where({ user_id: auth.uid })
            .orderBy('apply_date', 'desc')
            .limit(1)
            .get()

        // 获取用户信息和身份
        const userRes = await db.collection('uni-id-users').doc(auth.uid).field({ type: 1, student_expiry_date: 1 }).get()
        const user = userRes.data[0] || {}

        // Get student identity record
        const identityRes = await db.collection('student_identities')
            .where({
                user_id: auth.uid,
                status: 'active'
            })
            .get()

        const studentIdentity = identityRes.data[0]
        const isStudent = studentIdentity ? true : (user.type && Array.isArray(user.type) && user.type.includes('student'))
        const expiryDate = studentIdentity ? studentIdentity.expired_at : (user.student_expiry_date || null)
        const isExpired = expiryDate ? expiryDate < Date.now() : true

        return {
            code: 0,
            data: {
                application: applyRes.data[0] || null,
                expiryDate: expiryDate,
                isStudent: isStudent,
                isExpired: isExpired && isStudent // Only mark expired if they ARE a student
            }
        }
    },

    /**
     * 获取待审核申请列表（管理员）
     */
    async getStudentApplications(ctx, { status = 0 } = {}) {
        console.log('[getStudentApplications] 开始执行，status:', status)
        const auth = ctx.auth || await authenticate(ctx)
        console.log('[getStudentApplications] 鉴权结果:', auth)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()

        console.log('[getStudentApplications] 开始查询 student_applications，status:', status)
        const res = await db.collection('student_applications')
            .aggregate()
            .match({ status })
            .lookup({
                from: 'uni-id-users',
                localField: 'user_id',
                foreignField: '_id',
                as: 'user'
            })
            .unwind('$user')
            .sort({ apply_date: -1 })
            .end()

        console.log('[getStudentApplications] 查询结果数量:', res.data.length)
        return {
            code: 0,
            data: res.data
        }
    },

    /**
     * 审核学生申请（管理员）
     * V3.2 - 支持 force 强行通过模式
     */
    async auditStudentApplication(ctx, { id, status, expiryDate, remark, force }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()

        if (![1, 2].includes(status)) return { code: -1, message: '无效的状态' }

        // 获取申请记录
        const applicationRes = await db.collection('student_applications').doc(id).get()
        if (applicationRes.data.length === 0) return { code: -1, message: '申请不存在' }

        const application = applicationRes.data[0]
        const userId = application.user_id

        // v4.0 - Grid-Pattern Robust Update (Non-Transactional Read + Atomic Write)
        // 解决 "userRes.data[0] is undefined" 问题，兼容 OpenID/Mobile 查找

        try {
            // 1. 尝试多种方式查找用户 (非事务)
            let targetUserId = userId;
            let user = null;

            console.log('[auditStudent] 步骤1: 尝试通过 _id 查找用户:', userId)
            let userRes = await db.collection('uni-id-users').doc(userId).get()

            if (userRes.data && userRes.data.length > 0 && userRes.data[0]) {
                user = userRes.data[0]
            } else {
                console.warn('[auditStudent] 通过 _id 未找到用户，尝试通过 wx_openid.mp-weixin 查找')
                userRes = await db.collection('uni-id-users').where({
                    "wx_openid.mp-weixin": userId
                }).limit(1).get()

                if (userRes.data && userRes.data.length > 0 && userRes.data[0]) {
                    user = userRes.data[0]
                    targetUserId = user._id
                    console.log('[auditStudent] 通过 OpenID 找到用户，真实 _id:', targetUserId)
                } else {
                    // 尝试通过手机号 lookup (如果 application 对象里有手机号字段，但 student_applications 表通常只存了 user_id)
                    // 但此处 application 已经读出来了，如果有扩展字段可以利用。
                    // 暂且认为前两步通常足够。如果需要，可以查一次 application 关联的 user 若有 mobile
                    console.warn('[auditStudent] 暂无更多查找策略')
                }
            }

            if (status === 1) {
                if (!user) {
                    throw new Error(`无法找到对应用户 (尝试了 ID/OpenID) - Input: ${userId}`)
                }

                console.log('[auditStudent] 找到用户，准备更新身份:', user._id, user.nickname)

                // 2. 计算新身份 (Robust Merge)
                let userTypes = []
                if (user.type) {
                    if (Array.isArray(user.type)) {
                        userTypes = [...user.type]
                    } else {
                        userTypes = [user.type]
                    }
                }

                userTypes.push('student')
                userTypes.push('user')
                userTypes = [...new Set(userTypes)] // Unique

                console.log('[auditStudent] 最终身份数组:', userTypes)

                // 3. 执行更新 (Atomic)
                await db.collection('uni-id-users').doc(targetUserId).update({
                    type: userTypes,
                    student_expiry_date: expiryDate
                })

                // 3.1 Create or update student_identities record
                const identityRes = await db.collection('student_identities').where({ user_id: targetUserId }).get()
                if (identityRes.data.length > 0) {
                    await db.collection('student_identities').doc(identityRes.data[0]._id).update({
                        status: 'active',
                        application_id: id,
                        expired_at: expiryDate,
                        updated_at: Date.now()
                    })
                } else {
                    await db.collection('student_identities').add({
                        user_id: targetUserId,
                        application_id: id,
                        status: 'active',
                        expired_at: expiryDate,
                        created_at: Date.now(),
                        updated_at: Date.now()
                    })
                }
            }

            // 4. 更新申请单状态 (原子操作)
            await db.collection('student_applications').doc(id).update({
                status,
                audit_date: Date.now(),
                audit_remark: remark,
                expiry_date: status === 1 ? expiryDate : null,
                real_user_id: targetUserId
            })

            console.log('[auditStudentApplication] 审核逻辑完成')
            return { code: 0, message: '审核成功' }
        } catch (e) {
            console.error('[auditStudentApplication] 审核失败:', e)
            return { code: -1, message: '审核失败: ' + e.message }
        }
    }
}
