/**
 * 内部鉴权方法：验证身份 (兼容旧版调用)
 * @param {Object} ctx - 云对象上下文 (this)
 */
async function authenticate(ctx) {
    if (ctx.auth) return ctx.auth
    const { authenticate: auth } = require('auth-utils')
    return await auth(ctx)
}

module.exports = {
    authenticate
}
