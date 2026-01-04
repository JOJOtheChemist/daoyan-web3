/**
 * Profile Helper Functions
 * Vue 2 compatible utility functions for profile pages
 */

/**
 * 处理用户身份标签显示
 * @param {Object} user - 用户数据
 * @returns {Object} { badge, tags }
 */
export function processIdentityTags(user) {
    let badgeLabel = user.role && user.role.includes('admin')
        ? 'ADMIN'
        : (user.guest_id ? 'EXPERT' : 'USER')

    let tagsList = []

    if (user.identities && user.identities.length > 0) {
        if (badgeLabel !== 'ADMIN') {
            badgeLabel = user.identities[0]
        }
        tagsList = badgeLabel === 'ADMIN' ? user.identities : user.identities.slice(1)
    }

    return { badge: badgeLabel, tags: tagsList }
}

/**
 * 处理嘉宾身份标签显示
 * @param {Object} data - 嘉宾数据
 * @returns {Object} { badge, tags }
 */
export function processGuestIdentityTags(data) {
    let badgeLabel = 'USER'

    // Handle type field (it's an array according to schema)
    if (data.type && Array.isArray(data.type) && data.type.includes('expert')) {
        badgeLabel = 'EXPERT'
    }

    let tagsList = []

    if (data.identities && data.identities.length > 0) {
        badgeLabel = data.identities[0]
        tagsList = data.identities.slice(1)
    }

    return { badge: badgeLabel, tags: tagsList }
}

/**
 * 映射项目数据
 * @param {Array} projects - 原始项目数据
 * @returns {Array} 映射后的项目数据
 */
export function mapProjects(projects) {
    if (!projects || projects.length === 0) return []

    return projects.map(p => ({
        id: p._id,
        name: p.name,
        role: '创始人',
        description: p.description,
        iconBg: p.iconBg || '#' + Math.floor(Math.random() * 16777215).toString(16)
    }))
}

/**
 * 映射收藏产品数据
 * @param {Array} products - 原始产品数据
 * @returns {Array} 映射后的产品数据
 */
export function mapFavoriteProducts(products) {
    if (!products || products.length === 0) return []

    return products.map(p => ({
        id: p._id,
        icon: p.icon || '🚀',
        name: p.name,
        category: p.tags && p.tags.length > 0 ? p.tags[0] : '产品'
    }))
}

/**
 * 映射即将参加的活动
 * @param {Array} activities - 原始活动数据
 * @returns {Array} 映射后的活动数据
 */
export function mapUpcomingActivities(activities) {
    if (!activities || activities.length === 0) return []

    return activities.map(a => ({
        id: a._id,
        activityId: a._id,
        title: a.title,
        date: new Date(a.start_date).toLocaleDateString(),
        location: a.location || '线上',
        cover: a.cover_image,
        status: 'upcoming'
    }))
}

/**
 * 映射历史活动
 * @param {Array} activities - 原始活动数据
 * @returns {Array} 映射后的活动数据
 */
export function mapPastActivities(activities) {
    if (!activities || activities.length === 0) return []

    return activities.map(a => {
        let day = '01'
        let month = 'JAN'

        try {
            if (a.start_date) {
                const d = new Date(a.start_date)
                if (!isNaN(d.getTime())) {
                    const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
                    day = d.getDate().toString().padStart(2, '0')
                    month = monthNames[d.getMonth()] || 'JAN'
                }
            }
        } catch (e) {
            console.error('Date parse error', e)
        }

        return {
            id: a._id,
            activityId: a._id,
            day,
            month,
            tag: a.type === 'online' ? '线上' : ((a.tags && a.tags.length > 0) ? a.tags[0] : '线下'),
            title: a.title || '未命名活动',
            location: a.location ? a.location.name : (a.type === 'online' ? 'Online' : '待定'),
            reviewed: false
        }
    })
}

/**
 * 映射喜欢的产品（嘉宾页面）
 * @param {Array} products - 原始产品数据
 * @returns {Array} 映射后的产品数据
 */
export function mapLikedProducts(products) {
    if (!products || products.length === 0) return []

    return products.map(p => ({
        id: p._id,
        name: p.name,
        image: p.cover_image,
        price: p.price ? `$${p.price}` : 'Free'
    }))
}

/**
 * 生成邀请二维码
 * @returns {Promise<Object>} { success, qrCode?, error? }
 */
export async function generateInviteQrCode() {
    console.log('生成邀请二维码')
    uni.showLoading({ title: '生成中...', mask: true })

    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await Promise.race([
            userCenter.getInviteQrcode(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('请求超时')), 15000))
        ])

        console.log('二维码返回:', res)
        uni.hideLoading()

        if (res.code === 0 && res.data && res.data.qrcode_url) {
            const url = res.data.qrcode_url
            if (!url.startsWith('http')) {
                uni.showModal({ title: '错误', content: '返回的二维码地址无效', showCancel: false })
                return { success: false, error: '地址无效' }
            }

            return { success: true, qrCode: url }
        } else {
            uni.showModal({ title: '生成失败', content: res.message || '未知错误', showCancel: false })
            return { success: false, error: res.message }
        }
    } catch (e) {
        uni.hideLoading()
        console.error('QR Code Error:', e)
        uni.showModal({
            title: '请求异常',
            content: e.message || JSON.stringify(e),
            showCancel: false
        })
        return { success: false, error: e.message }
    }
}

/**
 * 生成分享二维码（嘉宾页面）
 * @param {string} guestId - 嘉宾ID
 * @returns {Promise<Object>} { success, qrCode?, error? }
 */
export async function generateShareQrCode(guestId) {
    console.log('生成分享二维码 for guest:', guestId)
    uni.showLoading({ title: '生成中...', mask: true })

    try {
        const appMain = uniCloud.importObject('app-main')
        const res = await appMain.generateShareQrcode({ id: guestId })

        console.log('二维码生成返回:', res)
        uni.hideLoading()

        if (res.code === 0 && res.data && res.data.qrcode_url) {
            const url = res.data.qrcode_url
            if (!url.startsWith('http')) {
                uni.showModal({ title: '错误', content: '返回的二维码地址无效', showCancel: false })
                return { success: false, error: '地址无效' }
            }

            return { success: true, qrCode: url }
        } else {
            uni.showModal({ title: '生成失败', content: res.message || '未知错误', showCancel: false })
            return { success: false, error: res.message }
        }
    } catch (e) {
        uni.hideLoading()
        console.error('QR Code Error:', e)
        uni.showModal({
            title: '请求异常',
            content: e.message || JSON.stringify(e),
            showCancel: false
        })
        return { success: false, error: e.message }
    }
}

/**
 * 从缓存加载个人资料
 * @param {string} cacheKey - 缓存键名
 * @returns {Object|null} 缓存的个人资料数据
 */
export function loadProfileFromCache(cacheKey = 'userInfo') {
    try {
        const cachedData = uni.getStorageSync(cacheKey)
        return cachedData || null
    } catch (e) {
        console.error('Load cache error:', e)
        return null
    }
}

/**
 * 保存个人资料到缓存
 * @param {string} cacheKey - 缓存键名
 * @param {Object} data - 个人资料数据
 * @returns {boolean} 是否保存成功
 */
export function saveProfileToCache(cacheKey = 'userInfo', data) {
    try {
        uni.setStorageSync(cacheKey, data)
        return true
    } catch (e) {
        console.error('Save cache error:', e)
        return false
    }
}

/**
 * 预览二维码图片
 * @param {string} qrCodeUrl - 二维码图片 URL
 */
export function handleQrCodePreview(qrCodeUrl) {
    if (!qrCodeUrl) {
        uni.showToast({ title: '二维码不存在', icon: 'none' })
        return
    }

    uni.previewImage({
        urls: [qrCodeUrl],
        current: qrCodeUrl
    })
}

/**
 * 加载嘉宾信息
 * @param {string} guestId - 嘉宾ID (member_id from guest_profiles collection)
 * @returns {Promise<Object>} { success, userInfo?, stats?, projects?, wishList?, qrCode?, error? }
 */
export async function loadGuestInfo(guestId) {
    try {
        console.log('[loadGuestInfo] === START ===')
        console.log('[loadGuestInfo] guestId:', guestId)

        const db = uniCloud.database()
        const dbCmd = db.command

        // Load guest profile - ONLY query guest_profiles table
        console.log('[loadGuestInfo] Querying guest_profiles...')
        const guestRes = await db.collection('guest_profiles')
            .doc(guestId)
            .get()

        console.log('[loadGuestInfo] guestRes:', JSON.stringify(guestRes))

        // Check if data exists in the response
        if (!guestRes.result || !guestRes.result.data || guestRes.result.data.length === 0) {
            console.error('[loadGuestInfo] No data returned!')
            return {
                success: false,
                error: `嘉宾不存在 (ID: ${guestId})`
            }
        }

        const guest = guestRes.result.data[0]
        console.log('[loadGuestInfo] guest:', JSON.stringify(guest))

        // Process identity tags
        const { badge, tags } = processGuestIdentityTags(guest)

        // Build userInfo - ONLY use fields from guest_profiles
        const userInfo = {
            _id: guest._id,
            name: guest.name || '嘉宾',
            title: guest.title || '',
            avatar: guest.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + guestId,
            badge,
            bio: guest.bio || '探索科技与创新的未来 ✨',
            tags,
            level: (guest.type && guest.type.includes('expert')) ? 'PRO' : 'LV.1'
        }

        console.log('[loadGuestInfo] userInfo:', JSON.stringify(userInfo))

        // Get actual follower count (fans)
        const followRes = await db.collection('user_follows')
            .where({
                following_id: guestId,
                following_type: 'guest'
            })
            .count()
        const fansCount = followRes.result.total || 0

        // Get actual dynamics count (posts)
        const dynamicsRes = await db.collection('dynamics')
            .where({
                guest_id: guestId
            })
            .count()
        const postsCount = dynamicsRes.result.total || 0

        // Get actual activity count
        const activityCountRes = await db.collection('activities')
            .where({
                speakers: dbCmd.elemMatch(dbCmd.eq(guestId))
            })
            .count()
        const activityCount = activityCountRes.result.total || 0

        // Stats in array format for StatsRow component
        const stats = [
            { value: activityCount.toString(), label: '参与活动' },
            { value: '0', label: '支持产品' },
            { value: '0', label: '关注' },
            { value: fansCount.toString(), label: '粉丝' },
            { value: postsCount.toString(), label: '动态' }
        ]

        // Check if current user is following this guest
        let isFollowed = false
        try {
            // Get UID from getCurrentUserInfo() or fallback to storage
            let uid = null
            const userInfo = uniCloud.getCurrentUserInfo()
            if (userInfo && userInfo.uid) {
                uid = userInfo.uid
            } else {
                // Fallback: try to decode from token if possible, or just skip
                console.warn('[loadGuestInfo] UID not found in uniCloud.getCurrentUserInfo()')
            }
            if (uid) {
                console.log('[loadGuestInfo] Checking follow for uid:', uid, 'guestId:', guestId)

                // Use the database directly to check for either guest or user follow type
                // This handles cases where a guest was followed before they were linked to a profile
                const followDoc = await db.collection('user_follows')
                    .where(dbCmd.and([
                        { follower_id: uid },
                        { following_id: guestId },
                        dbCmd.or([
                            { following_type: 'guest' },
                            { following_type: 'user' }
                        ])
                    ]))
                    .get()

                isFollowed = followDoc.result.data.length > 0
                console.log('[loadGuestInfo] isFollowed result:', isFollowed, 'count:', followDoc.result.data.length)
            } else {
                console.log('[loadGuestInfo] User not logged in, skipping follow check')
            }
        } catch (e) {
            console.error('[loadGuestInfo] Check follow status error:', e)
        }

        console.log('[loadGuestInfo] fans:', fansCount, 'posts:', postsCount, 'isFollowed:', isFollowed)
        console.log('[loadGuestInfo] === SUCCESS ===')
        return {
            success: true,
            userInfo,
            stats,
            isFollowed,
            projects: [],
            wishList: []
        }
    } catch (error) {
        console.error('[loadGuestInfo] === ERROR ===', error)
        return {
            success: false,
            error: error.message || '加载失败'
        }
    }
}

/**
 * 加载嘉宾活动信息
 * @param {string} guestId - 嘉宾ID (member_id from guest_profiles collection)
 * @returns {Promise<Object>} { success, upcomingTickets?, historyList?, error? }
 */
export async function loadGuestActivities(guestId) {
    try {
        const db = uniCloud.database()
        const dbCmd = db.command

        // Load activities where this guest is a speaker
        const activitiesRes = await db.collection('activities')
            .where({
                speakers: dbCmd.elemMatch(dbCmd.eq(guestId))
            })
            .orderBy('start_date', 'desc')
            .get()

        if (!activitiesRes.result || !activitiesRes.result.data || activitiesRes.result.data.length === 0) {
            return {
                success: true,
                upcomingTickets: [],
                historyList: []
            }
        }

        const activitiesData = activitiesRes.result.data

        const now = Date.now()
        const upcoming = []
        const past = []

        activitiesData.forEach(activity => {
            const activityDate = new Date(activity.start_date).getTime()
            if (activityDate > now) {
                upcoming.push(activity)
            } else {
                past.push(activity)
            }
        })

        // Map activities to the correct format
        const upcomingTickets = mapUpcomingActivities(upcoming)
        const historyList = mapPastActivities(past)

        return {
            success: true,
            upcomingTickets,
            historyList
        }
    } catch (error) {
        console.error('Load guest activities error:', error)
        return {
            success: false,
            error: error.message || '加载活动失败'
        }
    }
}

/**
 * 加载用户会员状态
 * @returns {Promise<Object>} { success, isMember, status, expiredAt, error? }
 */
export async function loadMembershipStatus() {
    try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getMembershipStatus()

        if (res.code === 0 && res.data) {
            return {
                success: true,
                isMember: res.data.is_member,
                status: res.data.status,
                expiredAt: res.data.expired_at
            }
        } else {
            return {
                success: false,
                error: res.message || '获取会员状态失败'
            }
        }
    } catch (e) {
        console.error('Load membership status error:', e)
        return {
            success: false,
            error: e.message || '加载会员状态异常'
        }
    }
}

