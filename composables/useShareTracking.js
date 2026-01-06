/**
 * 转发追踪相关的工具函数
 */

/**
 * 记录活动浏览
 * @param {string} activityId - 活动ID
 * @param {string} referrerId - 转发者ID（可选）
 */
export async function recordActivityView(activityId, referrerId = null) {
    try {
        const appMain = uniCloud.importObject('app-main')
        const result = await appMain.recordActivityView({
            activityId,
            referrerId
        })

        if (result.code === 0) {
            console.log('[转发追踪] 浏览记录成功')
        }
        return result
    } catch (error) {
        console.error('[转发追踪] 记录浏览失败:', error)
        return { code: -1, message: error.message }
    }
}

/**
 * 记录转发带来的报名
 * @param {string} activityId - 活动ID
 * @param {string} referrerId - 转发者ID
 * @param {string} registrationId - 报名记录ID
 */
export async function recordShareRegistration(activityId, referrerId, registrationId) {
    try {
        const appMain = uniCloud.importObject('app-main')
        const result = await appMain.recordShareRegistration({
            activityId,
            referrerId,
            registrationId
        })

        if (result.code === 0 && result.data?.points_awarded) {
            console.log(`[转发追踪] 积分已奖励: +${result.data.points_awarded}`)
        }
        return result
    } catch (error) {
        console.error('[转发追踪] 记录转发报名失败:', error)
        return { code: -1, message: error.message }
    }
}

/**
 * 生成分享配置（用于 onShareAppMessage 和 onShareTimeline）
 * @param {string} activityId - 活动ID
 * @param {string} activityTitle - 活动标题
 * @param {string} userId - 当前用户ID
 * @param {string} imageUrl - 分享图片（可选）
 */
export function generateShareConfig(activityId, activityTitle, userId, imageUrl = '') {
    const defaultTitle = activityTitle || '精彩活动，邀你参与！'
    // Remove forced default image. 
    // If imageUrl is empty, we return undefined/null for the image property 
    // so WeChat uses the default screenshot behavior.
    const shareImage = imageUrl || undefined

    return {
        // 分享给好友
        shareAppMessage: {
            title: defaultTitle,
            path: `/pages/activity-detail/activity-detail?id=${activityId}&from_user=${userId}`,
            imageUrl: shareImage
        },
        // 分享到朋友圈
        shareTimeline: {
            title: defaultTitle,
            query: `id=${activityId}&from_user=${userId}`,
            imageUrl: shareImage
        }
    }
}

/**
 * 解析URL中的转发者信息
 * @param {object} options - onLoad 的 options 参数
 * @returns {object} { activityId, referrerId }
 */
export function parseReferrer(options) {
    const activityId = options.id || options.activityId || ''
    const referrerId = options.from_user || options.referrer || null

    return {
        activityId,
        referrerId
    }
}

/**
 * 获取用户的转发统计数据
 * @param {string} userId - 用户ID（可选，不传则获取当前用户）
 */
export async function getUserShareStats(userId = null) {
    try {
        const appMain = uniCloud.importObject('app-main')
        const result = await appMain.getUserShareStats({
            userId
        })
        return result
    } catch (error) {
        console.error('[转发追踪] 获取用户统计失败:', error)
        return { code: -1, message: error.message }
    }
}

/**
 * 获取活动的转发统计数据
 * @param {string} activityId - 活动ID
 */
export async function getActivityShareStats(activityId) {
    try {
        const appMain = uniCloud.importObject('app-main')
        const result = await appMain.getActivityShareStats({
            activityId
        })
        return result
    } catch (error) {
        console.error('[转发追踪] 获取活动统计失败:', error)
        return { code: -1, message: error.message }
    }
}

/**
 * Generate Product Share Config
 * @param {string} productId
 * @param {string} productTitle
 * @param {string} userId
 * @param {string} imageUrl
 * @param {string} nickname
 */
export function generateProductShareConfig(productId, productTitle, userId, imageUrl = '', nickname = '') {
    const inviterText = nickname ? ` 邀请人: ${nickname}` : '';
    const defaultTitle = `邀请体验产品 ${productTitle}${inviterText}`;
    const shareImage = imageUrl || undefined

    return {
        // Share to Friend
        shareAppMessage: {
            title: defaultTitle,
            path: `/pages/product-detail/product-detail?id=${productId}&from_user=${userId}`,
            imageUrl: shareImage
        },
        // Share to Timeline
        shareTimeline: {
            title: defaultTitle,
            query: `id=${productId}&from_user=${userId}`,
            imageUrl: shareImage
        }
    }
}

