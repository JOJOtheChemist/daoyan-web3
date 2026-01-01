/**
 * 官方活动全面同步工具 (增量创建 + 封面更新)
 */
import { officialActivities } from '../../../static/activity-temp/official_activities.js';

const db = uniCloud.database();

/**
 * 解析官方活动的时间字符串
 */
function parseOfficialTime(timeStr) {
    if (!timeStr) {
        const now = Date.now();
        return { start: now, end: now + 3 * 3600 * 1000 };
    }

    try {
        // 1. 清理字符串
        let s = timeStr.trim()
            .replace(/年|月/g, '/')
            .replace(/日/g, ' ')
            .replace(/\./g, '/')
            .replace(/下午|晚上|pm/gi, ' ')
            .replace(/上午|早晨|am/gi, ' ')
            .replace(/点/g, ':00'); // 处理 "14点" -> "14:00"

        const parts = s.split(/~|到|-/).map(p => p.trim());
        const startPart = parts[0];

        let startMs = new Date(startPart).getTime();

        if (isNaN(startMs) || (startPart.length <= 10 && !startPart.includes(':'))) {
            const dateOnly = startPart.split(' ')[0];
            const dateParsed = new Date(dateOnly + ' 14:00').getTime();
            if (!isNaN(dateParsed)) {
                startMs = dateParsed;
            }
        }

        if (isNaN(startMs)) {
            console.warn(`无法解析时间字符串: "${timeStr}"，使用当前时间代替`);
            startMs = Date.now();
        }

        let endMs = startMs + 3 * 3600 * 1000;

        if (parts.length > 1) {
            const endPart = parts[1];
            if (endPart.includes(':')) {
                const startObj = new Date(startMs);
                const dateStr = `${startObj.getFullYear()}/${(startObj.getMonth() + 1).toString().padStart(2, '0')}/${startObj.getDate().toString().padStart(2, '0')}`;
                const e = new Date(dateStr + ' ' + endPart).getTime();
                if (!isNaN(e)) endMs = e;
            } else if (endPart.includes('/')) {
                const e = new Date(endPart).getTime();
                if (!isNaN(e)) endMs = e;
            }
        }

        return { start: startMs, end: endMs };
    } catch (e) {
        console.error('Time parse error:', e, timeStr);
        const now = Date.now();
        return { start: now, end: now + 3 * 3600 * 1000 };
    }
}

/**
 * 增量同步官方活动
 */
export async function syncOfficialActivities() {
    try {
        let updatedCount = 0;
        let createdCount = 0;
        let guestCreatedCount = 0;
        let errorCount = 0;
        const errors = [];

        console.log(`执行同步: 准备处理 ${officialActivities.length} 个官方活动...`);

        // 1. 获取数据库中的所有活动和嘉宾
        const actRes = await db.collection('activities').limit(500).get();
        const dbActivities = actRes.result ? actRes.result.data : (actRes.data || []);

        const guestRes = await db.collection('guest_profiles').limit(1000).get();
        const dbGuests = guestRes.result ? guestRes.result.data : (guestRes.data || []);

        for (const activityData of officialActivities) {
            try {
                const targetTitle = activityData.title.trim();

                // 查找该活动是否已存在
                const matchedActivity = dbActivities.find(act =>
                    act.title && act.title.trim() === targetTitle
                );

                if (matchedActivity) {
                    // 已存在，更新封面图
                    await db.collection('activities')
                        .doc(matchedActivity._id)
                        .update({
                            cover_image: activityData.cover_image
                        });
                    updatedCount++;
                    console.log(`✓ 已更新封面: ${targetTitle}`);
                    continue;
                }

                // 2. 准备嘉宾
                const speakerIds = [];
                for (const rawGuest of (activityData.raw_guests || [])) {
                    // 跳过无名嘉宾
                    if (!rawGuest.name || rawGuest.name.trim() === "") continue;

                    let guest = dbGuests.find(g => g.name === rawGuest.name);

                    if (guest) {
                        speakerIds.push(guest._id);
                    } else {
                        const newGuest = {
                            name: rawGuest.name,
                            title: rawGuest.title || '',
                            avatar: '',
                            type: ['guest'],
                            order: 0
                        };

                        try {
                            const addGuestRes = await db.collection('guest_profiles').add(newGuest);
                            const newId = addGuestRes.result ? addGuestRes.result.id : addGuestRes.id;
                            dbGuests.push({ ...newGuest, _id: newId });
                            speakerIds.push(newId);
                            guestCreatedCount++;
                        } catch (guestErr) {
                            console.error(`✗ 嘉宾创建失败: ${rawGuest.name}`, guestErr);
                            // 继续处理其他嘉宾
                        }
                    }
                }

                // 3. 创建活动
                const { start, end } = parseOfficialTime(activityData.raw_time);

                // 进行二次校验
                const startDate = new Date(start);
                const endDate = new Date(end);

                if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                    throw new Error(`无效的时间格式: "${activityData.raw_time}" (解析结果: start=${start}, end=${end})`);
                }

                const newActivity = {
                    title: targetTitle,
                    description: activityData.description || targetTitle,
                    cover_image: activityData.cover_image,
                    start_date: startDate,
                    end_date: endDate,
                    status: 1,
                    type: 'offline',
                    location: activityData.location || { name: '北京', address: '' },
                    speakers: speakerIds,
                    tags: ['Hot'],
                    price: 0,
                    currency: 'CNY'
                };

                await db.collection('activities').add(newActivity);
                createdCount++;
                console.log(`🆕 已创建活动: ${targetTitle}`);
            } catch (e) {
                errorCount++;
                // 打印详细错误信息
                const errorDetail = e.message || JSON.stringify(e);
                errors.push(`${activityData.title}: ${errorDetail}`);
                console.error(`✗ 流程中断: ${activityData.title}`, e);
            }
        }

        return {
            success: true,
            total: officialActivities.length,
            updated: updatedCount,
            created: createdCount,
            newGuests: guestCreatedCount,
            errors: errorCount,
            errorMessages: errors
        };
    } catch (e) {
        console.error('Global Sync Error:', e);
        return { success: false, error: e.message };
    }
}
