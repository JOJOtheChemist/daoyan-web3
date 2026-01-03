/**
 * 内部鉴权方法：解析 Token
 */
function parseToken(token) {
    if (!token) return null
    try {
        const decoded = Buffer.from(token, 'base64').toString('utf-8')
        const data = JSON.parse(decoded)
        // 验证 token 是否过期（7天）
        const expireTime = 7 * 24 * 60 * 60 * 1000
        if (Date.now() - data.timestamp > expireTime) return null
        return data
    } catch (e) {
        return null
    }
}

/**
 * 内部鉴权方法：验证身份
 * @param {Object} ctx - 云对象上下文 (this)
 */
function authenticate(ctx) {
    console.log('[auth] 正在执行鉴权 (Component)')
    try {
        // 1. 优先尝试 getUniIdToken
        let token = null
        if (typeof ctx.getUniIdToken === 'function') {
            token = ctx.getUniIdToken()
        }

        // 2. 尝试从 HttpInfo 中获取
        if (!token && typeof ctx.getHttpInfo === 'function') {
            const info = ctx.getHttpInfo()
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

        if (!token) {
            console.log('[auth] 未检测到 Token')
            return null
        }

        const payload = parseToken(token)
        if (!payload) {
            console.log('[auth] Token 解析失败或已过期:', token.substring(0, 10) + '...')
        }
        return payload
    } catch (e) {
        console.error('[auth] 鉴权过程发生异常:', e)
        return null
    }
}

module.exports = {
    authenticate
}
