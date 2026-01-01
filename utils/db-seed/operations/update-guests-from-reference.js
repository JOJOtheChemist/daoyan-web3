/**
 * 从参考数据更新嘉宾信息（只更新 activity_07-24）
 * 如果嘉宾不存在则创建，存在则更新 bio 字段
 */

import { guestUpdates } from '../data/guest-updates.js';

const db = uniCloud.database();

/**
 * 更新或创建嘉宾信息
 */
export async function updateGuestsFromReference() {
    try {
        let updatedCount = 0;
        let createdCount = 0;
        let errorCount = 0;
        const errors = [];

        console.log(`开始处理 ${guestUpdates.length} 个嘉宾信息 (activity_07-24)...`);

        for (const guestData of guestUpdates) {
            try {
                // 查找该嘉宾
                const result = await db.collection('guest_profiles')
                    .where({ name: guestData.name })
                    .limit(1)
                    .get();

                if (result.data && result.data.length > 0) {
                    // 嘉宾存在，更新 bio 字段
                    const guest = result.data[0];

                    await db.collection('guest_profiles')
                        .doc(guest._id)
                        .update({
                            bio: guestData.bio
                        });

                    updatedCount++;
                    console.log(`✓ 更新嘉宾: ${guestData.name}`);
                } else {
                    // 嘉宾不存在，创建新嘉宾
                    const newGuest = {
                        name: guestData.name,
                        bio: guestData.bio,
                        type: ['guest'],
                        order: 0
                    };

                    await db.collection('guest_profiles').add(newGuest);
                    createdCount++;
                    console.log(`🆕 创建嘉宾: ${guestData.name}`);
                }
            } catch (e) {
                errorCount++;
                errors.push(`${guestData.name}: ${e.message}`);
                console.error(`✗ 处理失败: ${guestData.name}`, e);
            }
        }

        return {
            success: true,
            total: guestUpdates.length,
            updated: updatedCount,
            created: createdCount,
            errors: errorCount,
            errorMessages: errors
        };
    } catch (e) {
        console.error('Update Guests From Reference Error:', e);
        return {
            success: false,
            error: e.message
        };
    }
}
