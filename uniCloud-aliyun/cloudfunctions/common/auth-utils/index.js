/**
 * 认证工具模块
 * 用于解析和验证自定义 token
 */

/**
 * 解析自定义 token
 * @param {string} token - Base64 编码的 token
 * @returns {object|null} - 解析后的 token 数据，失败返回 null
 */
function parseToken(token) {
    if (!token) {
        return null
    }

    try {
        const decoded = Buffer.from(token, 'base64').toString('utf-8')
        const data = JSON.parse(decoded)

        // 验证 token 是否过期（7天）
        const now = Date.now()
        const expireTime = 7 * 24 * 60 * 60 * 1000 // 7天
        if (now - data.timestamp > expireTime) {
            console.log('[auth-utils] Token 已过期')
            return null
        }

        return data
    } catch (error) {
        console.error('[auth-utils] Token 解析失败:', error)
        return null
    }
}

/**
 * 从请求中获取 token
 * @param {object} context - 云函数上下文
 * @returns {string|null} - token 字符串
 */
function getTokenFromContext(context) {
    if (!context) return null

    // 1. 如果是云对象上下文 (this)，尝试调用 getUniIdToken
    if (typeof context.getUniIdToken === 'function') {
        const token = context.getUniIdToken()
        if (token) return token
    }

    // 2. 尝试从 HttpInfo 中获取 (云对象上下文)
    if (typeof context.getHttpInfo === 'function') {
        const info = context.getHttpInfo()
        if (info && info.headers) {
            const token = info.token ||
                info.uniIdToken ||
                info.headers.token ||
                info.headers['uni-id-token'] ||
                info.headers['uniidtoken']
            if (token) return token
        } else if (info) {
            const token = info.token || info.uniIdToken
            if (token) return token
        }
    }

    // 3. 兼容普通云函数 (第一个参数为 context)
    return context.token ||
        context.TOKEN ||
        (context.CLOUDFUNCTION_CONTEXT && context.CLOUDFUNCTION_CONTEXT.token) ||
        context.uniIdToken ||
        null
}

/**
 * 验证用户身份
 * @param {object} context - 云函数上下文
 * @returns {object|null} - 用户信息，失败返回 null
 */
function authenticate(context) {
    const token = getTokenFromContext(context)

    if (!token) {
        return null
    }

    const tokenData = parseToken(token)

    if (!tokenData) {
        return null
    }

    return {
        uid: tokenData.uid,
        openid: tokenData.openid
    }
}

module.exports = {
    parseToken,
    getTokenFromContext,
    authenticate
}
