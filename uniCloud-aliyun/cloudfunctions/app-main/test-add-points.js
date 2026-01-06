/**
 * 测试脚本：手动给用户增加积分
 * 在云函数控制台执行此脚本
 */

const pointsUtils = require('points-utils')

module.exports = async function () {
    const db = uniCloud.database()
    const userId = '6956d316816a3fc7986825dc' // 你的用户ID

    console.log('===== 开始测试积分发放 =====')
    console.log('用户ID:', userId)

    try {
        const result = await pointsUtils.changePoints(db, {
            userId: userId,
            amount: 1,
            reason: 'test_manual',
            description: '手动测试积分发放',
            relatedId: 'test'
        })

        console.log('✅ 积分发放成功！')
        console.log('结果:', JSON.stringify(result, null, 2))

        // 查询用户当前积分
        const userRes = await db.collection('uni-id-users').doc(userId).get()
        if (userRes.data.length > 0) {
            console.log('用户当前积分:', userRes.data[0].score)
        }

        // 查询积分日志
        const logsRes = await db.collection('user_points_logs')
            .where({ user_id: userId })
            .orderBy('created_at', 'desc')
            .limit(5)
            .get()
        console.log('积分日志记录数:', logsRes.data.length)
        console.log('最新日志:', JSON.stringify(logsRes.data[0], null, 2))

        return {
            success: true,
            result: result,
            currentScore: userRes.data[0]?.score || 0
        }
    } catch (error) {
        console.error('❌ 积分发放失败！')
        console.error('错误对象:', error)
        console.error('错误消息:', error.message)
        console.error('错误堆栈:', error.stack)

        return {
            success: false,
            error: error.message
        }
    }
}
