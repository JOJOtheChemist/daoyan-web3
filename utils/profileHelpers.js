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
        logo: p.logo_image,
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
        const token = uni.getStorageSync('uni_id_token')

        return new Promise((resolve) => {
            uni.request({
                url: 'http://localhost:8000/api/v1/users/invite/qrcode',
                method: 'POST',
                header: {
                    'Authorization': `Bearer ${token}`
                },
                success: (res) => {
                    uni.hideLoading()
                    console.log('二维码返回:', res.data)

                    if (res.statusCode === 200 && res.data.qrcode_url) {
                        const url = res.data.qrcode_url
                        return resolve({ success: true, qrCode: url })
                    } else {
                        const errorMsg = (res.data && res.data.detail) ? res.data.detail : '服务端返回错误'
                        uni.showModal({ title: '生成失败', content: errorMsg, showCancel: false })
                        return resolve({ success: false, error: '生成失败' })
                    }
                },
                fail: (err) => {
                    uni.hideLoading()
                    console.error('QR Code Network Error:', err)
                    uni.showModal({ title: '网络错误', content: '连接服务器失败', showCancel: false })
                    return resolve({ success: false, error: '网络错误' })
                }
            })
        })
    } catch (e) {
        uni.hideLoading()
        console.error('QR Code Error:', e)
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
        // Emit global event for components to react
        if (cacheKey === 'userInfo') {
            uni.$emit('USER_INFO_UPDATED', data)
        }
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
        console.log('[loadGuestInfo] === START ===', guestId)

        const appMain = uniCloud.importObject('app-main')
        const res = await appMain.getGuestProfile({ id: guestId })

        if (res.code !== 0 || !res.data) {
            return { success: false, error: res.message || '未找到该用户或嘉宾资料' }
        }

        const data = res.data

        // Map User/Guest Info
        const userInfo = {
            _id: data._id,
            name: data.name || '用户',
            title: data.title || (data.type === 'user' ? '社区成员' : ''),
            avatar: data.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + data._id,
            badge: data.type === 'user' ? (data.badge || 'USER') : processGuestIdentityTags(data).badge, // Simplify
            bio: data.bio || '探索科技与创新的未来 ✨',
            tags: data.tags || [],
            level: (data.type && data.type.includes('expert')) ? 'PRO' : 'LV.1'
        }

        // Special logic for badge if not handled by server
        if (data.type === 'user' && !data.badge) {
            const { badge } = processIdentityTags(data) // Use client helper if needed, but data structure might differ
            userInfo.badge = badge
        }

        // Stats (from Server)
        const stats = data.stats || [
            { value: '0', label: '参与活动' },
            { value: '0', label: '主理项目' },
            { value: '0', label: '关注' },
            { value: '0', label: '粉丝' }
        ]

        return {
            success: true,
            userInfo,
            stats,
            projects: data.projects ? mapProjects(data.projects) : [],
            wishList: [], // Todo: fetch wishlist if needed
            isFollowed: false, // Handle in client or separate call
            // Pass raw activities for other helpers if needed
            rawActivities: data.activity_list || []
        }

    } catch (error) {
        console.error('[loadGuestInfo] error:', error)
        return { success: false, error: '加载失败' }
    }
}

/**
 * 加载嘉宾活动信息
 * @param {string} guestId - 嘉宾ID (member_id from guest_profiles collection)
 * @returns {Promise<Object>} { success, upcomingTickets?, historyList?, error? }
 */
export async function loadGuestActivities(guestId, preloadedActivities = null) {
    try {
        let activitiesData = preloadedActivities

        if (!activitiesData) {
            // If not preloaded, fetch from cloud
            const appMain = uniCloud.importObject('app-main')
            const res = await appMain.getGuestProfile({ id: guestId })
            if (res.code === 0 && res.data) {
                activitiesData = res.data.activity_list || []
            } else {
                activitiesData = []
            }
        }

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

        return {
            success: true,
            upcomingTickets: mapUpcomingActivities(upcoming),
            historyList: mapPastActivities(past)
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


/**
 * 映射社交链接到联系方式
 * @param {Array} socialLinks - 社交链接数组
 * @returns {Array} 映射后的联系方式数组
 */
export function mapSocialLinks(socialLinks) {
    if (!socialLinks || socialLinks.length === 0) return []

    return socialLinks.map(link => {
        let label = link.value
        let icon = '🔗'
        if (link.type === 'github') { label = 'GitHub'; icon = '' }
        if (link.type === 'twitter') { label = 'Twitter'; icon = '' }
        if (link.type === 'linkedin') { label = 'LinkedIn'; icon = '' }
        if (link.type === 'wechat') { label = '微信'; icon = '' }
        if (link.type === 'website') { label = '个人站'; icon = '🌐' }
        if (link.type === 'xiaohongshu') { label = '小红书'; icon = '📕' }
        if (link.type === 'douyin') { label = '抖音'; icon = '🎵' }
        if (link.type === 'jike') { label = '即刻'; icon = '🟡' }

        return {
            type: link.type,
            label: label,
            value: link.value,
            icon: icon
        }
    })
}
