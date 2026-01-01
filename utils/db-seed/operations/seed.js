/**
 * 主数据库初始化函数
 */
import { activities } from '../data/activities.js';
import { guest_profiles } from '../data/guest-profiles.js';
import { partners } from '../data/partners.js';
import { products } from '../data/products.js';
import { courses } from '../data/courses.js';

const db = uniCloud.database();

/**
 * 插入所有测试数据
 */
export async function seedDatabase() {
    const results = [];
    try {
        // 1. 嘉宾 (优先插入以获取ID)
        const resGuests = await db.collection('guest_profiles').add(guest_profiles);
        const guestIds = resGuests.result.ids;
        results.push({ collection: 'guest_profiles', success: true, count: guest_profiles.length });

        // 将嘉宾ID分配给活动 (示例:前三个活动分配不同的嘉宾)
        if (activities[0]) activities[0].speakers = [guestIds[0], guestIds[1], guestIds[2]];
        if (activities[1]) activities[1].speakers = [guestIds[3], guestIds[4]];
        if (activities[2]) activities[2].speakers = [guestIds[5], guestIds[6]];

        // 2. 活动
        const resActivities = await db.collection('activities').add(activities);
        results.push({ collection: 'activities', success: true, count: activities.length });

        // 3. 产品
        const resProducts = await db.collection('products').add(products);
        results.push({ collection: 'products', success: true, count: products.length });

        // 4. 课程
        const resCourses = await db.collection('courses').add(courses);
        results.push({ collection: 'courses', success: true, count: courses.length });

        // 5. 合作伙伴
        const resPartners = await db.collection('partners').add(partners);
        results.push({ collection: 'partners', success: true, count: partners.length });

        return { success: true, results };
    } catch (e) {
        console.error('Seed Error:', e);
        return { success: false, error: e.message };
    }
}
