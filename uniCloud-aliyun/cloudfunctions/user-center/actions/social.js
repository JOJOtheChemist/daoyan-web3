const { authenticate } = require('../utils/auth')

module.exports = {
    /**
     * 切换收藏状态
     */
    async toggleFavorite(ctx, { id, type = 'product' }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { errCode: 401, errMsg: '未登录', code: 401, message: '未登录' }
        if (!id) return { errCode: -1, errMsg: '参数错误', code: -1, message: '参数错误' }

        const db = uniCloud.database()
        const favCol = db.collection('user_favorites')

        // 检查是否已收藏
        const res = await favCol.where({
            user_id: auth.uid,
            favorite_id: id,
            type: type
        }).get()

        if (res.data.length > 0) {
            // 已收藏则取消
            await favCol.doc(res.data[0]._id).remove()
            return {
                errCode: 0,
                errMsg: '已取消收藏',
                code: 0,
                message: '已取消收藏',
                data: { liked: false }
            }
        } else {
            // 未收藏则添加
            await favCol.add({
                user_id: auth.uid,
                favorite_id: id,
                type: type,
                created_at: Date.now()
            })
            return {
                errCode: 0,
                errMsg: '已收藏',
                code: 0,
                message: '已收藏',
                data: { liked: true }
            }
        }
    },

    /**
     * 检查是否已收藏
     */
    async checkFavoriteStatus(ctx, { id, type = 'product' }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { errCode: 401, errMsg: '未登录', code: 401, message: '未登录' }
        if (!id) return { errCode: 0, errMsg: '', code: 0, data: { liked: false } }

        const db = uniCloud.database()
        const countRes = await db.collection('user_favorites').where({
            user_id: auth.uid,
            favorite_id: id,
            type: type
        }).count()

        return {
            errCode: 0,
            errMsg: '',
            code: 0,
            data: {
                liked: countRes.total > 0
            }
        }
    },

    /**
     * 获取我的收藏列表
     */
    async getMyFavorites(ctx, { type = 'product', page = 1, pageSize = 20 } = {}) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { errCode: 401, errMsg: '未登录', code: 401, message: '未登录' }

        const db = uniCloud.database()
        const _ = db.command

        // 使用 JQL 联表查询更高效，但此处演示基础查询
        const res = await db.collection('user_favorites')
            .where({
                user_id: auth.uid,
                type: type
            })
            .orderBy('created_at', 'desc')
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .get()

        const ids = res.data.map(item => item.favorite_id)
        if (ids.length === 0) {
            return {
                errCode: 0,
                errMsg: '',
                code: 0,
                data: { list: [], total: 0 }
            }
        }

        // 获取对应的产品详情
        const collectionName = type === 'product' ? 'products' : 'activities'
        const detailRes = await db.collection(collectionName)
            .where({
                _id: _.in(ids)
            })
            .get()

        // 维持收藏时间的顺序
        const sortedDetails = ids.map(id => detailRes.data.find(d => d._id === id)).filter(Boolean)

        const totalRes = await db.collection('user_favorites').where({
            user_id: auth.uid,
            type: type
        }).count()

        return {
            errCode: 0,
            errMsg: '',
            code: 0,
            data: {
                list: sortedDetails,
                total: totalRes.total
            }
        }
    },

    /**
     * [NEW] 关注用户或嘉宾
     */
    async followUser(ctx, { targetId, targetType = 'user' }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { errCode: 401, errMsg: '未登录', code: 401, message: '未登录' }
        if (!targetId) return { errCode: -1, errMsg: '目标ID为空', code: -1, message: '目标ID为空' }
        if (targetType === 'user' && targetId === auth.uid) return { errCode: -1, errMsg: '不能关注自己', code: -1, message: '不能关注自己' }

        const db = uniCloud.database()

        // 校验目标是否存在
        if (targetType === 'user') {
            const userCheck = await db.collection('uni-id-users').doc(targetId).get()
            if (userCheck.data.length === 0) return { errCode: 404, errMsg: '用户不存在', code: 404, message: '用户不存在' }
        } else if (targetType === 'guest') {
            const guestCheck = await db.collection('guest_profiles').doc(targetId).get()
            if (guestCheck.data.length === 0) return { errCode: 404, errMsg: '嘉宾不存在', code: 404, message: '嘉宾不存在' }
        } else {
            return { errCode: -1, errMsg: '无效的关注类型', code: -1, message: '无效的关注类型' }
        }

        const followCol = db.collection('user_follows')

        // 检查是否已关注
        const countRes = await followCol.where({
            follower_id: auth.uid,
            following_id: targetId,
            following_type: targetType
        }).count()

        if (countRes.total > 0) {
            return {
                errCode: 0,
                errMsg: '已关注',
                code: 0,
                message: '已关注',
                data: { added: false }
            }
        }

        await followCol.add({
            follower_id: auth.uid,
            following_id: targetId,
            following_type: targetType,
            created_at: Date.now()
        })

        return {
            errCode: 0,
            errMsg: '关注成功',
            code: 0,
            message: '关注成功',
            data: { added: true }
        }
    },

    /**
     * [NEW] 取消关注
     */
    async unfollowUser(ctx, { targetId, targetType = 'user' }) {
        const auth = ctx.auth || await authenticate(ctx)
        if (!auth) return { errCode: 401, errMsg: '未登录', code: 401, message: '未登录' }

        const db = uniCloud.database()
        const followCol = db.collection('user_follows')

        await followCol.where({
            follower_id: auth.uid,
            following_id: targetId,
            following_type: targetType
        }).remove()

        return { errCode: 0, errMsg: '已取消关注', code: 0, message: '已取消关注' }
    },

    /**
     * [NEW] 检查关注状态及获取粉丝/关注数
     */
    async getFollowInfo(ctx, { targetId, targetType = 'user' }) {
        const auth = ctx.auth || await authenticate(ctx)

        const db = uniCloud.database()
        const followCol = db.collection('user_follows')

        let isFollowed = false
        if (auth) {
            // 检查我看他
            const check = await followCol.where({
                follower_id: auth.uid,
                following_id: targetId,
                following_type: targetType
            }).count()
            isFollowed = check.total > 0
        }

        // 统计此人的粉丝数 (他被多少人关注)
        const followersCount = await followCol.where({
            following_id: targetId,
            following_type: targetType
        }).count()

        // 统计此人的关注数 (他关注了多少人)
        // 只有 User 类型才有关注行为 (Guest 暂无主动关注)
        let followingCount = 0
        if (targetType === 'user') {
            const countRes = await followCol.where({
                follower_id: targetId
            }).count()
            followingCount = countRes.total
        }

        return {
            code: 0,
            data: {
                isFollowed,
                followersCount: followersCount.total,
                followingCount
            }
        }
    }
}
