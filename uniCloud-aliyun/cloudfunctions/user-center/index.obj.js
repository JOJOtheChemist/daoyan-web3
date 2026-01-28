
const loginAction = require('./actions/login')
const guestAction = require('./actions/guest')
const profileAction = require('./actions/profile')
const socialAction = require('./actions/social')
const membershipAction = require('./actions/membership')
const bpRequestAction = require('./actions/bp-request')
const studentAction = require('./actions/student')

module.exports = {
    _before: async function () {
        const { authenticate } = require('auth-utils')
        this.auth = await authenticate(this)
        if (this.auth) {
            this.uid = this.auth.uid
            console.log(`[user-center] 认证成功, UID: ${this.uid}`)
        }
    },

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
    async submitGuestApplication(params) {
        return await guestAction.submitGuestApplication(this, params)
    },
    async getGuestApplications(params) {
        return await guestAction.getGuestApplications(this, params)
    },
    async auditGuestApplication(params) {
        return await guestAction.auditGuestApplication(this, params)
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
    async updateMyProfile(params) {
        return await profileAction.updateMyProfile(this, params)
    },
    async getUserActivities() {
        return await profileAction.getUserActivities(this)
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
    },

    // 会员相关
    async getMembershipStatus() {
        return await membershipAction.getMembershipStatus(this)
    },
    async createMembershipOrder(params) {
        return await membershipAction.createMembershipOrder(this, params)
    },
    async confirmMembershipPayment(params) {
        return await membershipAction.confirmMembershipPayment(this, params)
    },

    // BP访问请求相关
    async requestBpAccess(params) {
        return await bpRequestAction.requestBpAccess(this, params)
    },
    async handleBpRequest(params) {
        return await bpRequestAction.handleBpRequest(this, params)
    },

    async markBpRequestAsDeclined(params) {
        return await bpRequestAction.markBpRequestAsDeclined(this, params)
    },
    async getMyBpRequests() {
        return await bpRequestAction.getMyBpRequests(this)
    },
    async getPendingBpRequests() {
        return await bpRequestAction.getPendingBpRequests(this)
    },
    async getBpViewUrl(params) {
        return await bpRequestAction.getBpViewUrl(this, params)
    },
    async checkBpAccessStatus(params) {
        return await bpRequestAction.checkBpAccessStatus(this, params)
    },

    // 学生身份相关
    async applyStudentStatus(params) {
        return await studentAction.applyStudentStatus(this, params)
    },
    async getStudentStatus() {
        return await studentAction.getStudentStatus(this)
    },
    async getStudentApplications(params) {
        return await studentAction.getStudentApplications(this, params)
    },
    async auditStudentApplication(params) {
        return await studentAction.auditStudentApplication(this, params)
    },

    async getPublicUserInfo(params) {
        return await profileAction.getPublicUserInfo(this, params)
    },

    // 提现收款码相关
    async getPaymentQrcode() {
        return await profileAction.getPaymentQrcode(this)
    },
    async updatePaymentQrcode(params) {
        return await profileAction.updatePaymentQrcode(this, params)
    }
}
