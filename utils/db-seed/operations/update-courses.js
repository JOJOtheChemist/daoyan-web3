/**
 * 更新课程数据
 */
import { courses } from '../data/courses.js';

const db = uniCloud.database();

/**
 * 专门更新课程数据
 */
export async function updateCourses() {
    try {
        // 先清空原有的课程数据
        await db.collection('courses').where('_id != ""').remove();

        // 重新插入
        // Use JSON.parse(JSON.stringify(courses)) to avoid reference issues if reused
        const coursesToInsert = JSON.parse(JSON.stringify(courses));
        const res = await db.collection('courses').add(coursesToInsert);
        return {
            success: true,
            count: coursesToInsert.length
        };
    } catch (e) {
        console.error('Update Courses Error:', e);
        return { success: false, error: e.message };
    }
}
