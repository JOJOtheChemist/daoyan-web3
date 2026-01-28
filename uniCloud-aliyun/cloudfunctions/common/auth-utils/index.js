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

    let token = null

    // 1. 如果是云对象上下文 (this)，尝试调用 getUniIdToken
    if (typeof context.getUniIdToken === 'function') {
        token = context.getUniIdToken()
    }

    // 2. 尝试从方法参数中获取 (符合 云创工坊 模式)
    if (!token && typeof context.getParams === 'function') {
        const params = context.getParams()[0]
        if (params && params._token) {
            token = params._token
        }
    }

    // 3. 尝试从 HttpInfo 中获取 (云对象上下文)
    if (!token && typeof context.getHttpInfo === 'function') {
        const info = context.getHttpInfo()
        if (info && info.headers) {
            token = info.token ||
                info.uniIdToken ||
                info.headers.token ||
                info.headers['uni-id-token'] ||
                info.headers['uniidtoken']
        } else if (info) {
            token = info.token || info.uniIdToken
        }
    }

    // 3. 兼容普通云函数 (第一个参数为 context)
    if (!token) {
        token = context.token ||
            context.TOKEN ||
            (context.CLOUDFUNCTION_CONTEXT && context.CLOUDFUNCTION_CONTEXT.token) ||
            context.uniIdToken
    }

    // 清理可能存在的 Bearer 前缀
    if (token && typeof token === 'string') {
        token = token.replace(/^Bearer\s+/i, '')
    }

    return token
}

/**
 * 验证用户身份
 * @param {object} context - 云函数上下文
 * @returns {object|null} - 用户信息，失败返回 null
 */
async function authenticate(context) {
    const token = getTokenFromContext(context)
    console.log('[auth-utils] 正在验证 Token:', token ? (token.substring(0, 10) + '...') : 'null')

    if (!token) {
        console.warn('[auth-utils] 未发现 Token')
        return null
    }

    // 尝试自定义 Token 解析 (项目当前的方案)
    const tokenData = parseToken(token)
    console.log('[auth-utils] Token 解析结果:', tokenData ? '成功' : '失败')

    if (tokenData) {
        return {
            uid: tokenData.uid,
            openid: tokenData.openid
        }
    }

    return null
}

module.exports = {
    parseToken,
    getTokenFromContext,
    authenticate
}
