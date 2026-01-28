const { authenticate } = require('../utils/auth')
const db = uniCloud.database()
const dbCmd = db.command

/**
 * 获取认证用户信息的辅助函数
 */
async function getAuthUser(context) {
    const auth = context.auth || await authenticate(context)
    if (!auth) {
        throw new Error('未登录')
    }
    return auth
}


/**
 * 创建BP访问请求
 */
async function requestBpAccess(context, params) {
    const { uid } = await getAuthUser(context)
    const { project_id, request_message } = params

    if (!project_id) {
        return { code: 400, message: '项目ID不能为空' }
    }

    try {
        // 1. 查询项目信息
        const productRes = await db.collection('products').doc(project_id).get()
        if (!productRes.data || productRes.data.length === 0) {
            return { code: 404, message: '项目不存在' }
        }

        const product = productRes.data[0]

        // 2. 检查是否有BP文件
        if (!product.bp_file_url) {
            return { code: 400, message: '该项目暂无BP文件' }
        }

        // 3. 检查是否是自己的项目 (已暂时禁用，方便调试)
        // if (product.creator_id === uid || product.user_id === uid) {
        //     return { code: 400, message: '这是您自己的项目，无需申请' }
        // }

        const owner_id = product.creator_id || product.user_id

        // 4. 检查是否已有待处理的申请
        const existingRes = await db.collection('bp_access_requests')
            .where({
                requester_id: uid,
                project_id: project_id,
                status: dbCmd.in([0, 1]) // 待处理或已批准
            })
            .get()

        if (existingRes.data && existingRes.data.length > 0) {
            const existing = existingRes.data[0]
            if (existing.status === 0) {
                return { code: 400, message: '已有待处理的申请，请等待审核' }
            } else if (existing.status === 1) {
                // 检查是否过期
                const now = Date.now()
                if (existing.expires_at && existing.expires_at > now) {
                    return { code: 400, message: '您已获得访问权限' }
                }
            }
        }

        // 5. 创建新的访问请求
        const requestData = {
            requester_id: uid,
            project_id: project_id,
            owner_id: owner_id,
            status: 0,
            request_message: request_message || '',
            created_at: Date.now()
        }

        const addRes = await db.collection('bp_access_requests').add(requestData)

        return {
            code: 0,
            message: 'BP申请已发送',
            data: {
                request_id: addRes.id
            }
        }
    } catch (err) {
        console.error('[bp-request] 创建BP访问请求失败:', err)
        return { code: 500, message: '创建申请失败: ' + err.message }
    }
}

/**
 * 处理BP访问请求（批准或拒绝）
 */
async function handleBpRequest(context, params) {
    const { uid } = await getAuthUser(context)
    const { request_id, action } = params // action: 'approve' or 'reject'

    if (!request_id || !action) {
        return { code: 400, message: '参数不完整' }
    }

    try {
        // 1. 查询请求
        const requestRes = await db.collection('bp_access_requests').doc(request_id).get()
        if (!requestRes.data || requestRes.data.length === 0) {
            return { code: 404, message: '请求不存在' }
        }

        const request = requestRes.data[0]

        // 2. 验证权限（只有项目所有者可以处理）
        if (request.owner_id !== uid) {
            return { code: 403, message: '无权操作' }
        }

        // 3. 检查请求状态
        if (request.status !== 0) {
            return { code: 400, message: '该请求已被处理' }
        }

        // 4. 更新请求状态
        const updateData = {
            updated_at: Date.now()
        }

        if (action === 'approve') {
            updateData.status = 1
            // 设置30天后过期
            updateData.expires_at = Date.now() + 30 * 24 * 60 * 60 * 1000
        } else if (action === 'reject') {
            updateData.status = 2
        } else {
            return { code: 400, message: '无效的操作' }
        }

        await db.collection('bp_access_requests').doc(request_id).update(updateData)

        return {
            code: 0,
            message: action === 'approve' ? '已批准访问请求' : '已拒绝访问请求',
            data: {
                status: updateData.status
            }
        }
    } catch (err) {
        console.error('[bp-request] 处理BP访问请求失败:', err)
        return { code: 500, message: '处理请求失败: ' + err.message }
    }
}

/**
 * 获取我发出的BP请求
 */
async function getMyBpRequests(context) {
    const { uid } = await getAuthUser(context)

    try {
        // 排除已婉拒的请求 (status: 3)，只显示待处理(0)、已批准(1)、已拒绝(2)
        const res = await db.collection('bp_access_requests')
            .where({
                requester_id: uid,
                status: dbCmd.in([0, 1, 2]) // 排除 status: 3（已婉拒/已读）
            })
            .orderBy('created_at', 'desc')
            .limit(100)
            .get()

        const requests = res.data || []
        if (requests.length === 0) {
            return { code: 0, data: [] }
        }

        // 批量查询项目信息和所有者信息
        const projectIds = [...new Set(requests.map(r => r.project_id))]
        const ownerIds = [...new Set(requests.map(r => r.owner_id))]

        const [productsRes, ownersRes] = await Promise.all([
            db.collection('products').where({
                _id: dbCmd.in(projectIds)
            }).field({
                _id: true,
                name: true,
                description: true,
                user_id: true,
                creator_id: true
            }).get(),
            db.collection('uni-id-users').where({
                _id: dbCmd.in(ownerIds)
            }).field({
                _id: true,
                nickname: true,
                avatar: true
            }).get()
        ])

        const productsMap = {}
        const ownersMap = {}

        productsRes.data.forEach(p => {
            productsMap[p._id] = p
        })

        ownersRes.data.forEach(u => {
            ownersMap[u._id] = u
        })

        // 组装完整信息
        const enrichedRequests = requests.map(req => ({
            ...req,
            project: productsMap[req.project_id] || {},
            owner: ownersMap[req.owner_id] || {}
        }))

        return {
            code: 0,
            data: enrichedRequests
        }
    } catch (err) {
        console.error('[bp-request] 获取我的BP请求失败:', err)
        return { code: 500, message: '获取请求失败: ' + err.message }
    }
}

/**
 * 获取待处理的BP请求（我作为所有者）
 */
async function getPendingBpRequests(context) {
    const { uid } = await getAuthUser(context)

    try {
        // 联表查询，获取申请人信息和项目信息
        const res = await db.collection('bp_access_requests')
            .where({
                owner_id: uid,
                status: dbCmd.in([0, 1, 2, 3]) // 查询所有状态 (待处理、已批准、已拒绝、已查看)
            })
            .orderBy('created_at', 'desc')
            .limit(50)
            .get()

        const requests = res.data || []

        // 批量查询申请人信息和项目信息
        const requesterIds = [...new Set(requests.map(r => r.requester_id))]
        const projectIds = [...new Set(requests.map(r => r.project_id))]

        const [usersRes, productsRes] = await Promise.all([
            db.collection('uni-id-users').where({
                _id: dbCmd.in(requesterIds)
            }).field({
                _id: true,
                nickname: true,
                avatar: true
            }).get(),
            db.collection('products').where({
                _id: dbCmd.in(projectIds)
            }).field({
                _id: true,
                name: true,
                description: true
            }).get()
        ])

        const usersMap = {}
        const productsMap = {}

        usersRes.data.forEach(user => {
            usersMap[user._id] = user
        })

        productsRes.data.forEach(product => {
            productsMap[product._id] = product
        })

        // 组装完整信息
        const enrichedRequests = requests.map(req => ({
            ...req,
            requester: usersMap[req.requester_id] || {},
            project: productsMap[req.project_id] || {}
        }))

        return {
            code: 0,
            data: enrichedRequests
        }
    } catch (err) {
        console.error('[bp-request] 获取待处理BP请求失败:', err)
        return { code: 500, message: '获取请求失败: ' + err.message }
    }
}

/**
 * 获取BP文件的查看URL
 */
async function getBpViewUrl(context, params) {
    const { uid } = await getAuthUser(context)
    const { project_id } = params

    if (!project_id) {
        return { code: 400, message: '项目ID不能为空' }
    }

    try {
        // 1. 查询项目信息
        const productRes = await db.collection('products').doc(project_id).get()
        if (!productRes.data || productRes.data.length === 0) {
            return { code: 404, message: '项目不存在' }
        }

        const product = productRes.data[0]

        if (!product.bp_file_url) {
            return { code: 400, message: '该项目暂无BP文件' }
        }

        // 2. 检查是否是自己的项目
        const isOwner = product.creator_id === uid || product.user_id === uid

        if (!isOwner) {
            // 3. 如果不是所有者，检查是否有访问权限
            const requestRes = await db.collection('bp_access_requests')
                .where({
                    requester_id: uid,
                    project_id: project_id,
                    status: 1 // 已批准
                })
                .get()

            if (!requestRes.data || requestRes.data.length === 0) {
                return { code: 403, message: '您没有访问权限，请先申请' }
            }

            const request = requestRes.data[0]

            // 4. 检查是否过期
            if (request.expires_at && request.expires_at < Date.now()) {
                return { code: 403, message: '访问权限已过期，请重新申请' }
            }

            // 5. 记录查看时间（仅首次）
            if (!request.viewed_at) {
                await db.collection('bp_access_requests').doc(request._id).update({
                    viewed_at: Date.now(),
                    status: 3 // 已查看
                })
            }
        }

        // 6. 返回BP文件URL
        return {
            code: 0,
            data: {
                url: product.bp_file_url,
                name: product.bp_file_name || product.name + '_BP.pdf',
                project_name: product.name
            }
        }
    } catch (err) {
        console.error('[bp-request] 获取BP查看URL失败:', err)
        return { code: 500, message: '获取URL失败: ' + err.message }
    }
}

/**
 * 检查项目的BP访问状态
 */
async function checkBpAccessStatus(context, params) {
    const { uid } = await getAuthUser(context)
    const { project_ids } = params // 可以批量查询多个项目

    if (!project_ids || !Array.isArray(project_ids) || project_ids.length === 0) {
        return { code: 400, message: '项目ID列表不能为空' }
    }

    try {
        // 查询这些项目的访问请求状态
        const requestsRes = await db.collection('bp_access_requests')
            .where({
                requester_id: uid,
                project_id: dbCmd.in(project_ids)
            })
            .get()

        const statusMap = {}

        // 初始化所有项目状态
        project_ids.forEach(id => {
            statusMap[id] = {
                status: 'none', // none, pending, approved, rejected, expired
                canView: false,
                request_id: null
            }
        })

        // 更新实际状态
        requestsRes.data.forEach(req => {
            const now = Date.now()
            let status = 'none'
            let canView = false

            if (req.status === 0) {
                status = 'pending'
            } else if (req.status === 1) {
                if (req.expires_at && req.expires_at > now) {
                    status = 'approved'
                    canView = true
                } else {
                    status = 'expired'
                }
            } else if (req.status === 2) {
                status = 'rejected'
            } else if (req.status === 3) {
                if (req.expires_at && req.expires_at > now) {
                    status = 'approved'
                    canView = true
                } else {
                    status = 'expired'
                }
            }

            statusMap[req.project_id] = {
                status,
                canView,
                request_id: req._id
            }
        })

        return {
            code: 0,
            data: statusMap
        }
    } catch (err) {
        console.error('[bp-request] 检查BP访问状态失败:', err)
        return { code: 500, message: '检查状态失败: ' + err.message }
    }
}

/**
 * 婉拒/标记为已读（申请人使用）
 * 将已批准的BP请求标记为status 3，这样刷新后就不会再出现
 */
async function markBpRequestAsDeclined(context, params) {
    const { uid } = await getAuthUser(context)
    const { request_id } = params

    if (!request_id) {
        return { code: 400, message: '请求ID不能为空' }
    }

    try {
        // 1. 查询请求
        const requestRes = await db.collection('bp_access_requests').doc(request_id).get()
        if (!requestRes.data || requestRes.data.length === 0) {
            return { code: 404, message: '请求不存在' }
        }

        const request = requestRes.data[0]

        // 2. 验证权限（只有申请人可以婉拒）
        if (request.requester_id !== uid) {
            return { code: 403, message: '无权操作' }
        }

        // 3. 更新状态为 3（已婉拒/已读）
        await db.collection('bp_access_requests').doc(request_id).update({
            status: 3,
            updated_at: Date.now()
        })

        return {
            code: 0,
            message: '已标记为婉拒',
            data: { status: 3 }
        }
    } catch (err) {
        console.error('[bp-request] 标记婉拒失败:', err)
        return { code: 500, message: '操作失败: ' + err.message }
    }
}

module.exports = {
    requestBpAccess,
    handleBpRequest,
    getMyBpRequests,
    getPendingBpRequests,
    getBpViewUrl,
    checkBpAccessStatus,
    markBpRequestAsDeclined
}
