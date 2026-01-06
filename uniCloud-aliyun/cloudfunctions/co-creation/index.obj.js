// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129

/**
 * 内部鉴权方法：解析 Token
 */
function parseToken(token) {
    if (!token) return null
    try {
        if (typeof token === 'object') return token
        const decoded = Buffer.from(token, 'base64').toString('utf-8')
        const data = JSON.parse(decoded)
        const expireTime = 7 * 24 * 60 * 60 * 1000
        if (Date.now() - data.timestamp > expireTime) return null
        return data
    } catch (e) {
        return null
    }
}

function getAuth(ctx_obj) {
    let token = ctx_obj.getUniIdToken()
    if (!token) {
        const info = ctx_obj.getHttpInfo ? ctx_obj.getHttpInfo() : null
        if (info && info.headers) {
            token = info.token || info.uniIdToken || info.headers.token || info.headers['uni-id-token'] || info.headers['uniidtoken']
        }
    }
    if (!token) return null
    const payload = parseToken(token)
    if (!payload || !payload.uid) return null
    return payload
}

/**
 * 核心逻辑：获取城市主理人(共建者)申请状态
 */
async function _getCityPartnerStatus(ctx, params = {}) {
    let auth = getAuth(ctx)
    if (!auth && params && params.token) {
        auth = parseToken(params.token)
    }
    if (!auth) return { code: 401, message: '未登录' }

    const db = uniCloud.database()

    const applyRes = await db.collection('city_partner_applications')
        .where({ user_id: auth.uid })
        .orderBy('created_at', 'desc')
        .limit(1)
        .get()

    const partnerRes = await db.collection('city_partners')
        .where({
            user_id: auth.uid,
            status: 'active'
        })
        .get()

    const cityPartner = partnerRes.data[0]
    const userRes = await db.collection('uni-id-users').doc(auth.uid).field({ type: 1 }).get()
    const user = userRes.data[0] || {}

    return {
        code: 0,
        data: {
            application: applyRes.data[0] || null,
            isCoBuilder: !!cityPartner || (user.type && Array.isArray(user.type) && user.type.includes('co_builder')),
            city: cityPartner ? cityPartner.city : ''
        }
    }
}

/**
 * 核心逻辑：提交城市合伙人申请
 */
async function _submitCityPartnerApp(ctx, {
    contact_name,
    contact_info,
    city,
    resources,
    plan,
    images
}) {
    if (!contact_name || !contact_info || !city || !resources) {
        return { code: -1, message: '请填写必填项' }
    }

    const auth = getAuth(ctx)
    const user_id = auth ? auth.uid : ''
    const db = uniCloud.database()

    if (user_id) {
        const existing = await db.collection('city_partner_applications')
            .where({ user_id: user_id, status: 0 }).count()
        if (existing.total > 0) {
            return { code: -1, message: '您已有申请在审核中，请勿重复提交' }
        }
    }

    const appData = {
        user_id,
        contact_name,
        contact_info,
        city,
        resources,
        plan: plan || '',
        images: images || [],
        status: 0,
        created_at: Date.now()
    }

    const result = await db.collection('city_partner_applications').add(appData)
    return { code: 0, message: '提交成功', data: { id: result.id } }
}

module.exports = {
    _before: function () {
    },

    /**
     * 获取共建者申请状态
     */
    async getCoCreationStatus() {
        return _getCityPartnerStatus(this)
    },

    /**
     * 获取城市主理人(共建者)申请状态
     */
    async getCityPartnerStatus(params = {}) {
        return _getCityPartnerStatus(this, params)
    },

    /**
     * 获取嘉宾分享申请状态
     */
    async getGuestShareStatus(params = {}) {
        let auth = getAuth(this)
        if (!auth && params && params.token) {
            auth = parseToken(params.token)
        }
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        const applyRes = await db.collection('guest_share_applications')
            .where({ user_id: auth.uid })
            .orderBy('created_at', 'desc')
            .limit(1)
            .get()

        return {
            code: 0,
            data: {
                application: applyRes.data[0] || null
            }
        }
    },

    /**
     * 提交共创合作申请
     */
    async submitCoCreationApp(data) {
        return _submitCityPartnerApp(this, {
            contact_name: data.contact_name,
            contact_info: data.contact_info,
            city: '未指定',
            resources: data.resources,
            plan: data.description_raw,
            images: data.images
        })
    },

    /**
     * 提交城市合伙人申请
     */
    async submitCityPartnerApp(params = {}) {
        return _submitCityPartnerApp(this, params)
    },

    /**
     * 提交嘉宾分享申请
     */
    async submitGuestShareApp({
        contact_name,
        contact_info,
        topic,
        description,
        images
    }) {
        if (!contact_name || !contact_info || !topic || !description) {
            return { code: -1, message: '请填写必填项' }
        }

        const auth = getAuth(this)
        const user_id = auth ? auth.uid : ''
        const db = uniCloud.database()

        if (user_id) {
            const existing = await db.collection('guest_share_applications')
                .where({ user_id: user_id, status: 0 }).count()
            if (existing.total > 0) {
                return { code: -1, message: '您已有申请在审核中' }
            }
        }

        const appData = {
            user_id,
            contact_name,
            contact_info,
            topic,
            description,
            images: images || [],
            status: 0,
            created_at: Date.now()
        }

        const result = await db.collection('guest_share_applications').add(appData)
        return { code: 0, message: '提交成功', data: { id: result.id } }
    },

    /**
     * 获取城市合伙人申请列表（管理员）
     */
    async getCityPartnerApplications({ status = 0 } = {}) {
        const auth = getAuth(this)
        if (!auth) return { code: 401, message: '未登录' }
        const db = uniCloud.database()

        const res = await db.collection('city_partner_applications')
            .aggregate()
            .match({ status })
            .lookup({
                from: 'uni-id-users',
                localField: 'user_id',
                foreignField: '_id',
                as: 'user'
            })
            .unwind({ path: '$user', preserveNullAndEmptyArrays: true })
            .sort({ created_at: -1 })
            .end()

        return { code: 0, data: res.data }
    },

    /**
     * 审核城市合伙人申请
     */
    async auditCityPartnerApplication({ id, status, remark }) {
        const auth = getAuth(this)
        if (!auth) return { code: 401, message: '未登录' }

        const db = uniCloud.database()
        if (![1, 2].includes(status)) return { code: -1, message: '无效的状态' }

        const applicationRes = await db.collection('city_partner_applications').doc(id).get()
        if (applicationRes.data.length === 0) return { code: -1, message: '申请不存在' }

        const application = applicationRes.data[0]
        const userId = application.user_id

        if (!userId && status === 1) {
            return { code: -1, message: '数据异常：申请单缺失用户ID，无法通过' }
        }

        let targetUserId = userId;
        let user = null;
        let userRes = await db.collection('uni-id-users').doc(userId).get()

        if (userRes.data && userRes.data.length > 0 && userRes.data[0]) {
            user = userRes.data[0]
        } else {
            userRes = await db.collection('uni-id-users').where({ "wx_openid.mp-weixin": userId }).limit(1).get()
            if (userRes.data && userRes.data.length > 0 && userRes.data[0]) {
                user = userRes.data[0]
                targetUserId = user._id
            } else if (application.contact_info) {
                const mobileRes = await db.collection('uni-id-users').where({ mobile: application.contact_info }).limit(1).get()
                if (mobileRes.data && mobileRes.data.length > 0 && mobileRes.data[0]) {
                    user = mobileRes.data[0]
                    targetUserId = user._id
                }
            }
        }

        if (status === 1) {
            if (!user) {
                throw new Error(`无法找到对应用户 - Input: ${userId}`)
            }

            let userTypes = []
            if (user.type) {
                if (Array.isArray(user.type)) {
                    userTypes = [...user.type]
                } else {
                    userTypes = [user.type]
                }
            }
            userTypes.push('co_builder')
            userTypes.push('user')
            userTypes = [...new Set(userTypes)]

            await db.collection('uni-id-users').doc(targetUserId).update({
                type: userTypes
            })

            const partnerRes = await db.collection('city_partners').where({ user_id: targetUserId }).get()
            if (partnerRes.data.length > 0) {
                await db.collection('city_partners').doc(partnerRes.data[0]._id).update({
                    status: 'active',
                    application_id: id,
                    city: application.city,
                    updated_at: Date.now()
                })
            } else {
                await db.collection('city_partners').add({
                    user_id: targetUserId,
                    application_id: id,
                    city: application.city,
                    status: 'active',
                    created_at: Date.now(),
                    updated_at: Date.now()
                })
            }
        }

        await db.collection('city_partner_applications').doc(id).update({
            status,
            audit_date: Date.now(),
            audit_remark: remark,
            real_user_id: targetUserId
        })

        return { code: 0, message: '审核成功' }
    },

    /**
     * 获取共创申请列表（管理员）
     */
    async getCoCreationApplications({ status = 0 } = {}) {
        const auth = getAuth(this)
        if (!auth) return { code: 401, message: '未登录' }
        const db = uniCloud.database()
        const res = await db.collection('co_creation_applications')
            .aggregate()
            .match({ status })
            .lookup({
                from: 'uni-id-users',
                localField: 'user_id',
                foreignField: '_id',
                as: 'user'
            })
            .unwind({ path: '$user', preserveNullAndEmptyArrays: true })
            .sort({ created_at: -1 })
            .end()
        return { code: 0, data: res.data }
    },

    /**
     * 审核共创申请
     */
    async auditCoCreationApplication({ id, status, remark }) {
        const auth = getAuth(this)
        if (!auth) return { code: 401, message: '未登录' }
        const db = uniCloud.database()
        if (![1, 2].includes(status)) return { code: -1, message: '无效的状态' }
        const applicationRes = await db.collection('co_creation_applications').doc(id).get()
        if (applicationRes.data.length === 0) return { code: -1, message: '申请不存在' }
        const application = applicationRes.data[0]
        const userId = application.user_id
        const transaction = await db.startTransaction()
        try {
            await transaction.collection('co_creation_applications').doc(id).update({
                status,
                audit_date: Date.now(),
                audit_remark: remark
            })
            if (status === 1 && userId) {
                const userRes = await transaction.collection('uni-id-users').doc(userId).get()
                if (userRes.data && userRes.data.length > 0) {
                    const user = userRes.data[0]
                    let userTypes = []
                    if (user.type) {
                        if (Array.isArray(user.type)) userTypes = user.type
                        else userTypes = [user.type]
                    }
                    userTypes = userTypes.reduce((acc, val) => acc.concat(val), [])
                    userTypes.push('co_builder')
                    userTypes.push('user')
                    userTypes = [...new Set(userTypes)]
                    await transaction.collection('uni-id-users').doc(userId).update({ type: userTypes })
                }
            }
            await transaction.commit()
            return { code: 0, message: '审核成功' }
        } catch (e) {
            await transaction.rollback()
            return { code: -1, message: '审核失败: ' + e.message }
        }
    }
}
