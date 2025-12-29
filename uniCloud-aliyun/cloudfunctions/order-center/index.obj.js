// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
    _before: function () {
        // 鉴权检查
        if (!this.getUniIdToken()) {
            throw new Error('请先登录')
        }
    },

    /**
     * 创建订单
     * @param {String} itemId - 项目ID（活动/课程/产品）
     * @param {String} itemType - 项目类型 activity/course/product
     */
    async createOrder({ itemId, itemType }) {
        if (!itemId || !itemType) {
            return {
                code: -1,
                message: '参数不完整'
            }
        }

        const uid = this.getUniIdToken().uid
        const db = uniCloud.database()

        // 根据itemType查询对应的项目信息
        let itemData
        let collectionName

        switch (itemType) {
            case 'activity':
                collectionName = 'activities'
                break
            case 'course':
                collectionName = 'courses'
                break
            case 'product':
                collectionName = 'products'
                break
            default:
                return {
                    code: -1,
                    message: '无效的项目类型'
                }
        }

        const itemResult = await db.collection(collectionName).doc(itemId).get()
        if (itemResult.data.length === 0) {
            return {
                code: -1,
                message: '项目不存在'
            }
        }

        itemData = itemResult.data[0]

        // 确定金额和货币
        let amount = 0
        let currency = 'CNY'

        if (itemType === 'activity') {
            amount = itemData.price || 0
            currency = itemData.currency || 'CNY'
        } else if (itemType === 'course') {
            amount = itemData.price_value || 0
            currency = itemData.price_type === 'points' ? 'POINTS' : 'CNY'
        } else if (itemType === 'product') {
            amount = itemData.price || 0
        }

        // 创建订单
        const orderData = {
            user_id: uid,
            item_id: itemId,
            item_type: itemType,
            amount: amount,
            currency: currency,
            status: 0, // 待支付
            payment_method: currency === 'POINTS' ? 'points' : 'wechat',
            created_at: Date.now()
        }

        const orderResult = await db.collection('orders').add(orderData)

        return {
            code: 0,
            data: {
                orderId: orderResult.id,
                amount: amount,
                currency: currency
            }
        }
    },

    /**
     * 支付回调处理（微信支付）
     * 注意：实际生产环境需要验证微信签名
     */
    async paymentCallback({ orderId, transactionId }) {
        if (!orderId || !transactionId) {
            return {
                code: -1,
                message: '参数不完整'
            }
        }

        const db = uniCloud.database()

        // 更新订单状态
        await db.collection('orders')
            .doc(orderId)
            .update({
                status: 1, // 已支付
                transaction_id: transactionId,
                paid_at: Date.now()
            })

        return {
            code: 0,
            message: '支付成功'
        }
    }
}
