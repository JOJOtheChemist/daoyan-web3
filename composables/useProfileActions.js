import { ref } from 'vue'
import { handleQrCodePreview } from '@/utils/profileHelpers.js'

// QR Code Management
export function useQrCode() {
    const myQrCode = ref('')

    async function generateShareQrCode(guestId) {
        try {
            const db = uniCloud.database()
            const dbCmd = db.command

            // Check if guest has UID (registered user)
            const guestRes = await db.collection('member_info')
                .where({ member_id: guestId })
                .field({ uid: true })
                .get()

            if (guestRes.data.length > 0 && guestRes.data[0].uid) {
                // User is registered, generate invite QR code
                const uid = guestRes.data[0].uid
                const result = await uniCloud.callFunction({
                    name: 'user-center',
                    data: {
                        action: 'getInviteQrCode',
                        uid: uid
                    }
                })

                if (result.result && result.result.success && result.result.qrCodeUrl) {
                    myQrCode.value = result.result.qrCodeUrl
                    return { success: true, qrCode: result.result.qrCodeUrl }
                }
            }

            // Fallback: generate share QR code
            const shareResult = await uniCloud.callFunction({
                name: 'user-center',
                data: {
                    action: 'getShareQrCode',
                    guestId: guestId
                }
            })

            if (shareResult.result && shareResult.result.success && shareResult.result.qrCodeUrl) {
                myQrCode.value = shareResult.result.qrCodeUrl
                return { success: true, qrCode: shareResult.result.qrCodeUrl }
            }

            return { success: false, error: '二维码生成失败' }
        } catch (error) {
            console.error('Generate QR code error:', error)
            return { success: false, error: error.message }
        }
    }

    return {
        myQrCode,
        generateShareQrCode
    }
}

// Project Actions
export function useProjectActions() {
    function handleProjectClick(project) {
        uni.showToast({ title: `查看项目: ${project.name}`, icon: 'none' })
    }

    function handleBpRequest(project) {
        uni.showToast({ title: `申请 BP: ${project.name}`, icon: 'none' })
    }

    function handleRoadshow(project) {
        uni.showToast({ title: `申请路演: ${project.name}`, icon: 'none' })
    }

    function handleBusiness(project) {
        uni.showToast({ title: `商务合作: ${project.name}`, icon: 'none' })
    }

    return {
        handleProjectClick,
        handleBpRequest,
        handleRoadshow,
        handleBusiness
    }
}

// Activity Actions
export function useActivityActions() {
    function handleJoinActivity(ticket) {
        const activityId = ticket.activityId || ticket.activity_id || ticket.id
        if (activityId) {
            uni.navigateTo({
                url: `/pages/activity-detail/activity-detail?id=${activityId}`
            })
        } else {
            uni.showToast({ title: '活动ID不存在', icon: 'none' })
        }
    }

    function handleReviewClick(activity) {
        const activityId = activity.activityId || activity.activity_id || activity.id
        if (activityId) {
            uni.navigateTo({
                url: `/pages/activity-detail/activity-detail?id=${activityId}`
            })
        } else {
            uni.showToast({ title: '活动ID不存在', icon: 'none' })
        }
    }

    function handlePhotosClick(activity) {
        uni.showToast({ title: '查看活动照片', icon: 'none' })
    }

    return {
        handleJoinActivity,
        handleReviewClick,
        handlePhotosClick
    }
}

// Follow Actions
export function useFollowActions() {
    const isFollowed = ref(false)

    async function loadFollowInfo(userInfo, stats) {
        try {
            const currentUser = uni.getStorageSync('userInfo')
            if (!currentUser || !currentUser.uid) {
                return
            }

            const db = uniCloud.database()
            const result = await db.collection('follows')
                .where({
                    follower_uid: currentUser.uid,
                    following_uid: userInfo.value.uid
                })
                .count()

            isFollowed.value = result.total > 0
        } catch (error) {
            console.error('Load follow info error:', error)
        }
    }

    async function toggleFollow(userInfo, stats) {
        try {
            const currentUser = uni.getStorageSync('userInfo')
            if (!currentUser || !currentUser.uid) {
                uni.showToast({ title: '请先登录', icon: 'none' })
                return
            }

            const db = uniCloud.database()
            const dbCmd = db.command

            if (isFollowed.value) {
                // Unfollow
                await db.collection('follows')
                    .where({
                        follower_uid: currentUser.uid,
                        following_uid: userInfo.value.uid
                    })
                    .remove()

                isFollowed.value = false
                stats.value.fans = Math.max(0, stats.value.fans - 1)
                uni.showToast({ title: '已取消关注', icon: 'success' })
            } else {
                // Follow
                await db.collection('follows').add({
                    follower_uid: currentUser.uid,
                    following_uid: userInfo.value.uid,
                    created_at: Date.now()
                })

                isFollowed.value = true
                stats.value.fans += 1
                uni.showToast({ title: '关注成功', icon: 'success' })
            }
        } catch (error) {
            console.error('Toggle follow error:', error)
            uni.showToast({ title: '操作失败', icon: 'none' })
        }
    }

    return {
        isFollowed,
        toggleFollow,
        loadFollowInfo
    }
}

// Contact & Stats Actions
export function useContactStats() {
    function handleContactClick(contact) {
        if (contact.type === 'wechat') {
            uni.showModal({
                title: '微信号',
                content: contact.value,
                showCancel: true,
                cancelText: '关闭',
                confirmText: '复制',
                success: (res) => {
                    if (res.confirm) {
                        uni.setClipboardData({
                            data: contact.value,
                            success: () => {
                                uni.showToast({ title: '已复制', icon: 'success' })
                            }
                        })
                    }
                }
            })
        }
    }

    function handleStatClick(stat) {
        uni.showToast({ title: stat.label, icon: 'none' })
    }

    return {
        handleContactClick,
        handleStatClick
    }
}

// Wish List Actions
export function useWishList() {
    function handleWishClick(index, wishList) {
        const item = wishList.value[index]
        if (item && item.id) {
            uni.navigateTo({
                url: `/pages/product-detail/product-detail?id=${item.id}`
            })
        }
    }

    return {
        handleWishClick
    }
}
