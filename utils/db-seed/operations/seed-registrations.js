/**
 * 模拟生成报名数据
 */
const db = uniCloud.database();

export async function seedRegistrations() {
    try {
        console.log('开始模拟生成报名数据...');

        // 1. 先清空原有的报名信息
        await db.collection('registrations').where({ _id: db.command.exists(true) }).remove();

        // 2. 获取所有活动
        const actRes = await db.collection('activities').get();
        const activities = actRes.result.data;

        const identities = ['投资人', '创业者', '行业专家', '运营者', '开发者', '自媒体', '设计师'];
        let totalCount = 0;

        for (const act of activities) {
            // 为每个活动随机生成 30-80 条报名记录
            const regCount = Math.floor(Math.random() * 50) + 30;
            const registrations = [];

            for (let i = 0; i < regCount; i++) {
                registrations.push({
                    activity_id: act._id,
                    user_id: 'mock_user_' + Math.random().toString(36).substr(2, 9),
                    identity: identities[Math.floor(Math.random() * identities.length)],
                    status: 1
                });
            }

            if (registrations.length > 0) {
                await db.collection('registrations').add(registrations);
                totalCount += registrations.length;
            }
        }

        return {
            success: true,
            count: totalCount
        };
    } catch (e) {
        console.error('Seed Registrations Error:', e);
        return { success: false, error: e.message };
    }
}
