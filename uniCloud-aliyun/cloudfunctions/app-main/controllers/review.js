/**
 * 活动评价控制器
 * 处理活动评价的提交和查询
 */

const { authenticate } = require('auth-utils')
const db = uniCloud.database()
const dbCmd = db.command

module.exports = {
    /**
     * 提交活动评价
     * @param {Object} params - 评价参数
     * @param {String} params.activity_id - 活动ID
     * @param {Number} params.rating - 评分(1-5)
     * @param {String} params.review_text - 评价文字
     * @param {Array} params.tags - 快捷标签
     * @param {Array} params.images - 图片URLs
     */
    async submitReview({ activity_id, rating, review_text, tags = [], images = [] }) {
        const auth = this.auth || await authenticate(this)
        if (!auth) {
            // 获取 token 状态用于调试
            const token = await require('auth-utils').getTokenFromContext(this)
            return {
                code: 401,
                message: `登录已失效或未登录 (Token: ${token ? '已获取' : '未获取'})，请尝试重新登录。`
            }
        }

        const uid = auth.uid

        // 验证必填参数
        if (!activity_id || !rating || rating < 1 || rating > 5) {
            return {
                code: 400,
                message: '参数错误'
            }
        }

        try {
            // 检查是否已评价过
            const existingReview = await db.collection('activity_reviews')
                .where({
                    activity_id,
                    user_id: uid
                })
                .get()

            if (existingReview.data.length > 0) {
                return {
                    code: 400,
                    message: '您已经评价过该活动'
                }
            }

            // 获取用户的guest_id (如果有)
            let guest_id = null
            const guestProfile = await db.collection('guest_profiles')
                .where({ user_id: uid })
                .field({ _id: true })
                .get()

            if (guestProfile.data.length > 0) {
                guest_id = guestProfile.data[0]._id
            }

            // 创建评价记录
            const reviewData = {
                activity_id,
                user_id: uid,
                guest_id,
                rating,
                review_text: review_text || '',
                tags: tags || [],
                images: images || [],
                status: 'published',
                created_at: new Date(),
                updated_at: new Date()
            }

            const result = await db.collection('activity_reviews').add(reviewData)

            if (result.id) {
                // 计算积分奖励
                let points = 50 // 基础积分
                if (review_text && review_text.length >= 50) {
                    points = 100 // 文字超过50字,双倍积分
                }

                // 调用积分工具添加积分
                const pointsUtils = require('../utils/points-utils')
                await pointsUtils.addPoints({
                    user_id: uid,
                    guest_id,
                    points,
                    type: 'activity_review',
                    description: `评价活动奖励`,
                    related_id: activity_id
                })

                return {
                    code: 0,
                    message: '评价成功',
                    data: {
                        review_id: result.id,
                        points_earned: points
                    }
                }
            }

            return {
                code: 500,
                message: '评价失败'
            }

        } catch (error) {
            console.error('提交评价失败:', error)
            return {
                code: 500,
                message: '系统错误',
                error: error.message
            }
        }
    },

    /**
     * 获取活动评价列表
     * @param {Object} params - 查询参数
     * @param {String} params.activity_id - 活动ID
     * @param {Number} params.page - 页码(默认1)
     * @param {Number} params.page_size - 每页数量(默认10)
     */
    async getReviews({ activity_id, page = 1, page_size = 10 }) {
        if (!activity_id) {
            return {
                code: 400,
                message: '缺少活动ID'
            }
        }

        try {
            const offset = (page - 1) * page_size

            // 查询评价,关联用户信息和嘉宾信息
            const result = await db.collection('activity_reviews')
                .where({
                    activity_id,
                    status: 'published'
                })
                .field({
                    _id: true,
                    user_id: true,
                    guest_id: true,
                    rating: true,
                    review_text: true,
                    tags: true,
                    images: true,
                    created_at: true
                })
                .orderBy('created_at', 'desc')
                .skip(offset)
                .limit(page_size)
                .get()

            // 获取总数
            const countRes = await db.collection('activity_reviews')
                .where({
                    activity_id,
                    status: 'published'
                })
                .count()

            // 填充用户和嘉宾信息
            const reviews = await Promise.all(result.data.map(async (review) => {
                // 获取用户信息
                const userInfo = await db.collection('uni-id-users')
                    .doc(review.user_id)
                    .field({ nickname: true, avatar_file: true })
                    .get()

                // 获取嘉宾信息(如果有)
                let guestInfo = null
                if (review.guest_id) {
                    const guestRes = await db.collection('guest_profiles')
                        .doc(review.guest_id)
                        .field({ name: true, company: true, title: true })
                        .get()

                    if (guestRes.data.length > 0) {
                        guestInfo = guestRes.data[0]
                    }
                }

                return {
                    ...review,
                    user_info: userInfo.data.length > 0 ? userInfo.data[0] : null,
                    guest_info: guestInfo
                }
            }))

            return {
                code: 0,
                data: {
                    reviews,
                    total: countRes.total,
                    page,
                    page_size
                }
            }

        } catch (error) {
            console.error('获取评价列表失败:', error)
            return {
                code: 500,
                message: '系统错误',
                error: error.message
            }
        }
    },

    /**
     * 获取活动评价统计
     * @param {Object} params - 查询参数
     * @param {String} params.activity_id - 活动ID
     */
    async getReviewStats({ activity_id }) {
        if (!activity_id) {
            return {
                code: 400,
                message: '缺少活动ID'
            }
        }

        try {
            // 获取所有评价
            const reviews = await db.collection('activity_reviews')
                .where({
                    activity_id,
                    status: 'published'
                })
                .field({ rating: true })
                .get()

            const total = reviews.data.length

            if (total === 0) {
                return {
                    code: 0,
                    data: {
                        total: 0,
                        average_rating: 0,
                        satisfaction: 0
                    }
                }
            }

            // 计算平均评分
            const totalRating = reviews.data.reduce((sum, r) => sum + r.rating, 0)
            const averageRating = totalRating / total

            // 计算满意度(4星及以上的百分比)
            const satisfiedCount = reviews.data.filter(r => r.rating >= 4).length
            const satisfaction = Math.round((satisfiedCount / total) * 100)

            return {
                code: 0,
                data: {
                    total,
                    average_rating: parseFloat(averageRating.toFixed(1)),
                    satisfaction
                }
            }

        } catch (error) {
            console.error('获取评价统计失败:', error)
            return {
                code: 500,
                message: '系统错误',
                error: error.message
            }
        }
    },

    /**
     * 获取当前用户的评价列表
     * @param {Object} params - 查询参数
     * @param {Number} params.page - 页码(默认1)
     * @param {Number} params.page_size - 每页数量(默认20)
     */
    async getMyReviews({ page = 1, page_size = 20 }) {
        const auth = this.auth || await authenticate(this)
        if (!auth) {
            return {
                code: 401,
                message: '请先登录'
            }
        }

        const uid = auth.uid

        try {
            const offset = (page - 1) * page_size

            // 1. 并发查询两种评价
            const [activityRes, productRes] = await Promise.all([
                db.collection('activity_reviews')
                    .where({
                        user_id: uid,
                        status: 'published'
                    })
                    .field({
                        _id: true,
                        activity_id: true,
                        rating: true,
                        review_text: true,
                        tags: true,
                        images: true,
                        helpful_count: true,
                        created_at: true
                    })
                    .orderBy('created_at', 'desc')
                    .limit(page * page_size) // 简单合并分页策略
                    .get(),
                db.collection('product_reviews')
                    .where({
                        user_id: uid,
                        status: 'published'
                    })
                    .field({
                        _id: true,
                        product_id: true,
                        rating: true,
                        review_text: true,
                        tags: true,
                        images: true,
                        helpful_count: true,
                        created_at: true
                    })
                    .orderBy('created_at', 'desc')
                    .limit(page * page_size)
                    .get()
            ])

            // 2. 标记类型并合并
            let allRawReviews = [
                ...activityRes.data.map(r => ({ ...r, type: 'activity' })),
                ...productRes.data.map(r => ({ ...r, type: 'product' }))
            ]

            // 3. 排序并截取当前页所需数据 (简单实现)
            // 注意：这种合并方式在大数据量下会有性能问题，但对于个人评价列表通常足够
            allRawReviews.sort((a, b) => {
                const dateA = new Date(a.created_at).getTime()
                const dateB = new Date(b.created_at).getTime()
                return dateB - dateA
            })

            const total = allRawReviews.length // 这里只是当前抓取的总量，不是数据库真实总量，但在简单实现中可行
            const pagedReviews = allRawReviews.slice(offset, offset + page_size)

            // 4. 并发获取关联信息 (活动或产品)
            const reviews = await Promise.all(pagedReviews.map(async (review) => {
                if (review.type === 'activity') {
                    // 获取活动信息
                    const activityInfo = await db.collection('activities')
                        .doc(review.activity_id)
                        .field({
                            _id: true,
                            title: true,
                            name: true,
                            cover_image: true,
                            poster_url: true
                        })
                        .get()

                    const activity = activityInfo.data.length > 0 ? activityInfo.data[0] : null

                    return {
                        type: 'activity',
                        review_id: review._id,
                        activity_id: review.activity_id,
                        target_name: activity ? (activity.title || activity.name || '未知活动') : '未知活动',
                        target_icon: activity ? (activity.cover_image || activity.poster_url || '') : '',
                        rating: review.rating,
                        review_text: review.review_text || '',
                        tags: review.tags || [],
                        images: review.images || [],
                        helpful_count: review.helpful_count || 0,
                        created_at: review.created_at
                    }
                } else {
                    // 获取产品信息
                    const productInfo = await db.collection('products')
                        .doc(review.product_id)
                        .field({
                            name: true,
                            cover_image: true
                        })
                        .get()

                    const product = productInfo.data.length > 0 ? productInfo.data[0] : null

                    return {
                        type: 'product',
                        review_id: review._id,
                        product_id: review.product_id,
                        target_name: product ? (product.name || '未知产品') : '未知产品',
                        target_icon: product ? (product.cover_image || '') : '',
                        rating: review.rating,
                        review_text: review.review_text || '',
                        tags: review.tags || [],
                        images: review.images || [],
                        helpful_count: review.helpful_count || 0,
                        created_at: review.created_at
                    }
                }
            }))

            return {
                code: 0,
                data: {
                    reviews,
                    total: total,
                    page,
                    page_size
                }
            }

        } catch (error) {
            console.error('获取我的评价失败:', error)
            return {
                code: 500,
                message: '系统错误',
                error: error.message
            }
        }
    },

    /**
     * 获取最新评价列表 (公开接口, 绕过权限限制获取用户信息)
     * @param {Object} params - 查询参数
     * @param {Number} params.page - 页码(默认1)
     * @param {Number} params.page_size - 每页数量(默认10)
     */
    async getLatestReviews({ page = 1, page_size = 10 }) {
        try {
            const offset = (page - 1) * page_size

            // 查询所有已发布的评价
            const result = await db.collection('activity_reviews')
                .where({
                    status: 'published'
                })
                .field({
                    _id: true,
                    user_id: true,
                    guest_id: true,
                    activity_id: true,
                    rating: true,
                    review_text: true,
                    tags: true,
                    images: true,
                    helpful_count: true,
                    created_at: true
                })
                .orderBy('created_at', 'desc')
                .skip(offset)
                .limit(page_size)
                .get()

            // 填充详细信息
            const reviews = await Promise.all(result.data.map(async (review) => {
                // 1. 获取用户信息
                let userInfo = null
                if (review.user_id) {
                    const userRes = await db.collection('uni-id-users')
                        .doc(review.user_id)
                        .field({ nickname: true, avatar_file: true, avatar: true })
                        .get()
                    if (userRes.data.length > 0) {
                        userInfo = userRes.data[0]
                    }
                }

                // 2. 获取ゲスト信息 (优先使用 guest_id)
                let guestInfo = null
                if (review.guest_id) {
                    const guestRes = await db.collection('guest_profiles')
                        .doc(review.guest_id)
                        .field({ name: true, title: true, avatar: true })
                        .get()
                    if (guestRes.data.length > 0) {
                        guestInfo = guestRes.data[0]
                    }
                }

                // 3. 获取活动信息
                let activityInfo = null
                if (review.activity_id) {
                    const actRes = await db.collection('activities')
                        .doc(review.activity_id)
                        .field({ _id: true, title: true, name: true, cover_image: true, poster_url: true, start_time: true })
                        .get()
                    if (actRes.data.length > 0) {
                        activityInfo = actRes.data[0]
                    }
                }

                return {
                    ...review,
                    user_info: userInfo,
                    guest_info: guestInfo,
                    activity_info: activityInfo
                }
            }))

            return {
                code: 0,
                data: {
                    reviews
                }
            }

        } catch (error) {
            console.error('获取最新评价列表失败:', error)
            return {
                code: 500,
                message: '系统错误',
                error: error.message
            }
        }
    }
}
