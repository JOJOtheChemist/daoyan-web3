/**
 * BP访问请求管理 Composable
 * 处理完整的BP申请→待办→批准→查看流程
 */


/**
 * 发送BP访问请求
 * @param {String} projectId - 项目ID
 * @param {String} projectName - 项目名称（用于显示）
 * @returns {Promise<Object>}
 */
export async function requestBpAccess(projectId, projectName = '该项目') {
    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.requestBpAccess({
            project_id: projectId
        })

        if (res.code === 0) {
            uni.showModal({
                title: '申请已发送',
                content: `您的BP查看申请已发送给${projectName}的所有者，请等待对方批准。`,
                showCancel: false,
                confirmText: '知道了'
            })
            return { success: true, message: '申请已发送' }
        } else {
            // 处理各种错误情况
            let errorTitle = '申请失败'
            let errorContent = res.message || '请稍后重试'

            if (res.message && res.message.includes('已有待处理')) {
                errorTitle = '请勿重复申请'
                errorContent = '您已提交过申请，请耐心等待对方处理。'
            } else if (res.message && res.message.includes('已获得访问权限')) {
                errorTitle = '无需重复申请'
                errorContent = '您已获得访问权限，可以直接查看BP。'
            } else if (res.message && res.message.includes('暂无BP')) {
                errorTitle = '暂无BP文件'
                errorContent = '该项目暂未上传BP文件。'
            }

            uni.showModal({
                title: errorTitle,
                content: errorContent,
                showCancel: false
            })
            return { success: false, message: res.message }
        }
    } catch (error) {
        console.error('[requestBpAccess] 发送BP申请失败:', error)
        uni.showModal({
            title: '网络错误',
            content: '发送申请失败，请检查网络连接后重试。',
            showCancel: false
        })
        return { success: false, error }
    }
}

/**
 * 批准BP访问请求
 * @param {String} requestId - 请求ID
 * @param {String} requesterName - 申请人姓名（用于显示）
 * @returns {Promise<Object>}
 */
export async function approveBpRequest(requestId, requesterName = '对方') {
    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.handleBpRequest({
            request_id: requestId,
            action: 'approve'
        })

        if (res.code === 0) {
            uni.showToast({
                title: '已批准访问',
                icon: 'success',
                duration: 2000
            })
            return { success: true }
        } else {
            uni.showToast({
                title: res.message || '操作失败',
                icon: 'none'
            })
            return { success: false, message: res.message }
        }
    } catch (error) {
        console.error('[approveBpRequest] 批准BP请求失败:', error)
        uni.showToast({
            title: '操作失败，请重试',
            icon: 'none'
        })
        return { success: false, error }
    }
}

/**
 * 拒绝BP访问请求
 * @param {String} requestId - 请求ID
 * @returns {Promise<Object>}
 */
export async function rejectBpRequest(requestId) {
    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.handleBpRequest({
            request_id: requestId,
            action: 'reject'
        })

        if (res.code === 0) {
            uni.showToast({
                title: '已拒绝',
                icon: 'success'
            })
            return { success: true }
        } else {
            uni.showToast({
                title: res.message || '操作失败',
                icon: 'none'
            })
            return { success: false, message: res.message }
        }
    } catch (error) {
        console.error('[rejectBpRequest] 拒绝BP请求失败:', error)
        uni.showToast({
            title: '操作失败，请重试',
            icon: 'none'
        })
        return { success: false, error }
    }
}

/**
 * 婉拒BP访问请求（申请人使用）
 * 将已批准的请求标记为已读/婉拒，刷新后不再出现
 * @param {String} requestId - 请求ID
 * @returns {Promise<Object>}
 */
export async function declineBpRequest(requestId) {
    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.markBpRequestAsDeclined({
            request_id: requestId
        })

        if (res.code === 0) {
            uni.showToast({
                title: '已婉拒',
                icon: 'success'
            })
            return { success: true }
        } else {
            uni.showToast({
                title: res.message || '操作失败',
                icon: 'none'
            })
            return { success: false, message: res.message }
        }
    } catch (error) {
        console.error('[declineBpRequest] 婉拒请求失败:', error)
        uni.showToast({
            title: '操作失败，请重试',
            icon: 'none'
        })
        return { success: false, error }
    }
}

/**
 * 查看BP文档
 * @param {String} projectId - 项目ID
 * @returns {Promise<Object>}
 */
export async function viewBpDocument(projectId) {
    try {
        uni.showLoading({ title: '加载中...', mask: true })

        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getBpViewUrl({
            project_id: projectId
        })

        uni.hideLoading()

        if (res.code === 0 && res.data) {
            // 跳转到BP查看页面
            uni.navigateTo({
                url: `/pages/bp-viewer/bp-viewer?url=${encodeURIComponent(res.data.url)}&name=${encodeURIComponent(res.data.name)}`
            })
            return { success: true }
        } else {
            // 处理错误情况
            let errorTitle = '无法查看BP'
            let errorContent = res.message || '请稍后重试'

            if (res.message && res.message.includes('没有访问权限')) {
                errorTitle = '需要申请权限'
                errorContent = '您需要先申请查看权限，等待项目所有者批准。'
            } else if (res.message && res.message.includes('已过期')) {
                errorTitle = '访问权限已过期'
                errorContent = '您的访问权限已过期（30天有效期），请重新申请。'
            } else if (res.message && res.message.includes('暂无BP')) {
                errorTitle = '暂无BP文件'
                errorContent = '该项目暂未上传BP文件。'
            }

            uni.showModal({
                title: errorTitle,
                content: errorContent,
                showCancel: false
            })
            return { success: false, message: res.message }
        }
    } catch (error) {
        uni.hideLoading()
        console.error('[viewBpDocument] 查看BP失败:', error)
        uni.showToast({
            title: '加载失败，请重试',
            icon: 'none'
        })
        return { success: false, error }
    }
}

/**
 * 检查项目的BP访问状态
 * @param {String} projectId - 项目ID
 * @returns {Promise<String>} - 返回状态: 'none', 'pending', 'approved', 'expired', 'no-bp'
 */
export async function checkBpAccessStatus(projectId) {
    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.checkBpAccessStatus({
            project_ids: [projectId]
        })

        if (res.code === 0 && res.data && res.data[projectId]) {
            return res.data[projectId].status || 'none'
        }
        return 'none'
    } catch (error) {
        console.error('[checkBpAccessStatus] 检查BP状态失败:', error)
        return 'none'
    }
}

/**
 * 加载待处理的BP请求列表（用于"待办"标签）
 * @returns {Promise<Array>}
 */
export async function loadPendingBpRequests() {
    try {
        // [Verified] Add login check to prevent guest errors
        const token = uni.getStorageSync('uni_id_token')
        if (!token) return []

        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getPendingBpRequests()

        if (res.code === 0 && res.data) {
            // 转换为RequestList组件需要的格式
            return res.data.map(req => {
                let statusText = '申请查看 BP'
                let approveText = '同意'
                let rejectText = '拒绝'
                let isProcessed = false
                let icon = 'DOC'
                let isRead = false // 未读标记

                if (req.status === 1 || req.status === 3) {
                    statusText = '已同意查看'
                    approveText = '已同意'
                    rejectText = '忽略'
                    isProcessed = true
                    icon = 'OK'
                    isRead = true // 已处理视为已读
                } else if (req.status === 2) {
                    statusText = '已拒绝查看'
                    approveText = '已拒绝'
                    rejectText = '忽略'
                    isProcessed = true
                    icon = 'X'
                    isRead = true // 已处理视为已读
                } else {
                    // status === 0
                    statusText = '申请查看 BP'
                    approveText = '同意'
                    rejectText = '拒绝'
                }

                return {
                    requestId: req._id,
                    type: 'bp_access', // 标记请求类型
                    status: req.status,
                    avatar: (req.requester && req.requester.avatar) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.requester_id}`,
                    name: (req.requester && req.requester.nickname) || '用户',
                    role: statusText,
                    time: formatTime(req.created_at),
                    icon: icon,
                    title: '申请获取 BP',
                    desc: `项目：${(req.project && req.project.name) || '未知项目'}`,
                    rejectText: rejectText,
                    approveText: approveText,
                    isProcessed: isProcessed, // 用于前端控制按钮点击无效等
                    isRead: isRead // 用于控制badge显示
                }
            })
        }
        return []
    } catch (error) {
        console.error('[loadPendingBpRequests] 加载BP请求失败:', error)
        return []
    }
}

/**
 * 格式化时间显示
 * @param {Number} timestamp - 时间戳
 * @returns {String}
 */
function formatTime(timestamp) {
    if (!timestamp) return '刚刚'

    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    return new Date(timestamp).toLocaleDateString()
}

/**
 * 获取我发出的BP请求列表（用于"待办"标签的历史记录）
 * @returns {Promise<Array>}
 */
export async function loadMyBpRequests() {
    try {
        // [Verified] Add login check to prevent guest errors
        const token = uni.getStorageSync('uni_id_token')
        if (!token) return []

        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getMyBpRequests()

        if (res.code === 0 && res.data) {
            // 转换为RequestList组件需要的格式
            return res.data.map(req => {
                let statusInfo = getStatusInfo(req)

                // 只有已通过(1)且未查看，才视为未读（提醒用户查看）
                // status 3 (已查看) 为已读
                // status 0 (pending), 2 (rejected) 视为已读（历史消息）
                const isRead = req.status !== 1

                return {
                    requestId: req._id,
                    projectId: req.project_id, // 用于查看BP
                    type: 'bp_view', // 标记为查看类型
                    status: req.status,

                    // 显示项目Icon或所有者头像
                    avatar: (req.project && req.project.icon) || (req.owner && req.owner.avatar) || `https://api.dicebear.com/7.x/identicon/svg?seed=${req.project_id}`,
                    name: (req.project && req.project.name) || '未知项目',
                    role: '项目所有者: ' + ((req.owner && req.owner.nickname) || '未知'),

                    time: formatTime(req.created_at),
                    icon: 'DOC',
                    title: statusInfo.title,
                    desc: statusInfo.desc,

                    // 按钮文本
                    rejectText: statusInfo.canView ? '婉拒' : '', // 可查看时显示"婉拒"按钮
                    approveText: statusInfo.actionText, // 查看 BP

                    // 额外标志，控制按钮行为
                    isViewAction: statusInfo.canView,
                    isReadOnly: !statusInfo.canView,
                    isRead: isRead // 用于控制badge显示
                }
            })
        }
        return []
    } catch (error) {
        console.error('[loadMyBpRequests] 加载我的BP请求失败:', error)
        return []
    }
}

function getStatusInfo(req) {
    const now = Date.now()
    if (req.status === 0) {
        return { title: '申请正在审核中', desc: '请耐心等待', actionText: '审核中', canView: false }
    } else if (req.status === 1 || req.status === 3) {
        if (req.expires_at && req.expires_at > now) {
            return { title: '申请已通过', desc: '您现在可以查看 BP', actionText: '查看 BP', canView: true }
        } else {
            return { title: '权限已过期', desc: '请重新申请', actionText: '已过期', canView: false }
        }
    } else if (req.status === 2) {
        return { title: '申请被拒绝', desc: '项目方拒绝了您的申请', actionText: '已拒绝', canView: false }
    }
    return { title: '未知状态', desc: '', actionText: '', canView: false }
}
