
const loginAction = require('./actions/login')
const guestAction = require('./actions/guest')
const profileAction = require('./actions/profile')
const socialAction = require('./actions/social')

module.exports = {
    // 登录相关
    async loginByWeixin(params) {
        return await loginAction.loginByWeixin(this, params)
    },

    // 嘉宾相关
    async getAvailableGuests() {
        return await guestAction.getAvailableGuests(this)
    },
    async claimGuest(params) {
        return await guestAction.claimGuest(this, params)
    },

    // 个人资料相关
    async getMyProfile() {
        return await profileAction.getMyProfile(this)
    },
    async bindInviter(params) {
        return await profileAction.bindInviter(this, params)
    },
    async getInviteQrcode() {
        return await profileAction.getInviteQrcode(this)
    },
    async resolveInviteCode(params) {
        return await profileAction.resolveInviteCode(this, params)
    },

    // 社交相关 (收藏/关注)
    async toggleFavorite(params) {
        return await socialAction.toggleFavorite(this, params)
    },
    async checkFavoriteStatus(params) {
        return await socialAction.checkFavoriteStatus(this, params)
    },
    async getMyFavorites(params) {
        return await socialAction.getMyFavorites(this, params)
    },
    async followUser(params) {
        return await socialAction.followUser(this, params)
    },
    async unfollowUser(params) {
        return await socialAction.unfollowUser(this, params)
    },
    async getFollowInfo(params) {
        return await socialAction.getFollowInfo(this, params)
    }
}
