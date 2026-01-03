/**
 * 更新活动数据
 */
import { activities } from '../data/activities.js';
import { guest_profiles } from '../data/guest-profiles.js';

const db = uniCloud.database();

/**
 * 专门更新活动数据 (包含嘉宾关联)
 */
export async function updateActivities() {
    try {
        // 1. 获取现有嘉宾,如果没有则先初始化嘉宾
        let res = await db.collection('guest_profiles').limit(10).get();
        let guests = res.result.data;

        if (!guests || guests.length === 0) {
            console.log('检测到嘉宾库为空,正在自动初始化嘉宾数据...');
            await db.collection('guest_profiles').add(guest_profiles);
            res = await db.collection('guest_profiles').limit(10).get();
            guests = res.result.data;
        }

        const guestIds = guests.map(g => g._id);

        if (guestIds.length > 0) {
            // 将 Alex Chen (index=8 in seed) 和 Sarah Wu (index=9 in seed) 
            // 绑定到前两个活动,作为"即将参加"的测试

            // 找到 Alex 和 Sarah 的 ID
            const alex = guests.find(g => g.name === 'Alex Chen');
            const sarah = guests.find(g => g.name === 'Sarah Wu');
            const alexId = alex ? alex._id : guestIds[guestIds.length - 2];
            const sarahId = sarah ? sarah._id : guestIds[guestIds.length - 1];

            // 优化分配逻辑：确保每位嘉宾至少参加一个活动
            // 1. 先把每人分配到一个随机活动
            const guestActivityMap = new Map();
            guestIds.forEach(gid => {
                const randomActIndex = Math.floor(Math.random() * activities.length);
                if (!guestActivityMap.has(randomActIndex)) guestActivityMap.set(randomActIndex, []);
                guestActivityMap.get(randomActIndex).push(gid);
            });

            // 2. 遍历活动,填充 speakers
            activities.forEach((activity, index) => {
                let activitySpeakers = guestActivityMap.get(index) || [];

                // 补充随机嘉宾,让每个活动看起来热闹点 (至少3人)
                while (activitySpeakers.length < 3) {
                    const randomGuest = guestIds[Math.floor(Math.random() * guestIds.length)];
                    if (!activitySpeakers.includes(randomGuest)) {
                        activitySpeakers.push(randomGuest);
                    }
                }

                // 强制分配 Alex 到前两个活动 (2026年,未来)
                if (index < 2 && alexId) {
                    if (!activitySpeakers.includes(alexId)) activitySpeakers.push(alexId);
                }
                // 强制分配 Sarah 到第2、3个活动
                if (index >= 1 && index <= 2 && sarahId) {
                    if (!activitySpeakers.includes(sarahId)) activitySpeakers.push(sarahId);
                }

                activity.speakers = activitySpeakers;
            });
        }

        // 2. 清空并重新插入活动
        await db.collection('activities').where('_id != ""').remove();
        const addRes = await db.collection('activities').add(activities);

        return {
            success: true,
            total_guests: guests.length,
            total_activities: activities.length
        };
    } catch (e) {
        console.error('Update Activities Error:', e);
        return { success: false, error: e.message };
    }
}
