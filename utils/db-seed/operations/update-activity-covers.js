/**
 * 专门更新活动封面图
 */
import { officialActivities } from '../../../static/activity-temp/official_activities.js';

const db = uniCloud.database();

/**
 * 批量更新活动封面图
 */
export async function updateActivityCovers() {
    try {
        let updatedCount = 0;
        let notFoundCount = 0;
        let errorCount = 0;
        const errors = [];

        console.log(`开始批量更新 ${officialActivities.length} 个活动的封面图...`);

        // 1. 获取数据库中现有的所有活动，用于匹配
        const dbRes = await db.collection('activities').limit(500).get();
        const dbActivities = dbRes.result ? dbRes.result.data : (dbRes.data || []);

        console.log(`数据库中共有 ${dbActivities.length} 个活动`);

        for (const activityData of officialActivities) {
            try {
                // 查找活动 (支持去除空格后的精确匹配)
                const targetTitle = activityData.title.trim();
                const matchedActivities = dbActivities.filter(act =>
                    act.title && act.title.trim() === targetTitle
                );

                if (matchedActivities.length > 0) {
                    // 更新所有匹配的活动 (处理同名活动)
                    for (const activity of matchedActivities) {
                        await db.collection('activities')
                            .doc(activity._id)
                            .update({
                                cover_image: activityData.cover_image
                            });

                        updatedCount++;
                        console.log(`✓ 更新封面: ${activity.title} (ID: ${activity._id})`);
                    }
                } else {
                    notFoundCount++;
                    console.warn(`! 未找到活动: "${targetTitle}"`);
                }
            } catch (e) {
                errorCount++;
                errors.push(`${activityData.title}: ${e.message}`);
                console.error(`✗ 更新失败: ${activityData.title}`, e);
            }
        }

        return {
            success: true,
            total: officialActivities.length,
            updated: updatedCount,
            notFound: notFoundCount,
            errors: errorCount,
            errorMessages: errors
        };
    } catch (e) {
        console.error('Update Activity Covers Error:', e);
        return {
            success: false,
            error: e.message
        };
    }
}
