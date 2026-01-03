/**
 * 活动-嘉宾关联修复工具
 * 逻辑：读取 guest-profiles-full.json
 * 1. 解析每个嘉宾的 avatar 路径，提取 activity_XX 信息
 * 2. 匹配数据库中已存在的活动和嘉宾（按名字，忽略大小写）
 * 3. 更新活动的 speakers 字段
 * 
 * 注意：此函数不处理海报，仅处理关联关系。
 */
import guestProfilesFull from '../data/guest-profiles-full.json';
import { officialActivities } from '../../../static/activity-temp/official_activities.js';

const db = uniCloud.database();

export async function syncActivitiesFromSource(onLog) {
    try {
        if (onLog) onLog(`开始关联修复: 扫描嘉宾档案 (${guestProfilesFull.length} 人)...`);

        // 1. 获取所有活动 (Map: folder -> Activity Object)
        let existingActivities = [];
        const resA = await db.collection('activities').limit(500).get();
        existingActivities = resA.result.data;

        // 建立映射：folder -> activity 和 title -> activity
        const actByFolder = {};
        const actByTitle = {};
        existingActivities.forEach(a => {
            actByTitle[a.title] = a;
        });

        // 从 officialActivities 建立 folder -> title 映射
        officialActivities.forEach(oa => {
            if (oa.folder) {
                const act = actByTitle[oa.title];
                if (act) {
                    actByFolder[oa.folder] = act;
                }
            }
        });

        // 2. 获取所有嘉宾 (Map: LowerName -> ID)
        let guests = [];
        const resG = await db.collection('guest_profiles').limit(1000).get();
        guests = resG.result.data;
        // 分页获取更多嘉宾
        if (guests.length === 1000) {
            const resG2 = await db.collection('guest_profiles').skip(1000).limit(1000).get();
            guests = guests.concat(resG2.result.data);
            if (resG2.result.data.length === 1000) {
                const resG3 = await db.collection('guest_profiles').skip(2000).limit(1000).get();
                guests = guests.concat(resG3.result.data);
            }
        }

        const guestMap = {};
        guests.forEach(g => {
            if (g.name) guestMap[g.name.trim().toLowerCase()] = g._id;
        });

        if (onLog) onLog(`当前数据库: 活动 ${existingActivities.length} 个, 嘉宾 ${guests.length} 人`);

        // 3. 解析 guest-profiles-full.json，按活动分组
        const activityGuestMap = {}; // activity_XX -> [guest names]

        guestProfilesFull.forEach(guestProfile => {
            const avatar = guestProfile.avatar || '';
            const name = guestProfile.name;

            if (!name || !avatar) return;

            // 从 avatar 提取 activity_XX
            // 例如: "https://...cdn.../guests-temp/activity_13/安宕宕.jpg"
            const match = avatar.match(/activity_(\d+)/);
            if (match) {
                const activityFolder = `activity_${match[1]}`;
                if (!activityGuestMap[activityFolder]) {
                    activityGuestMap[activityFolder] = [];
                }
                activityGuestMap[activityFolder].push(name);
            }
        });

        if (onLog) onLog(`从头像路径识别到 ${Object.keys(activityGuestMap).length} 个活动的嘉宾关联`);

        let updatedCount = 0;
        let matchedGuestCount = 0;
        let notFoundGuests = [];

        // 4. 遍历活动，更新 speakers
        for (const [actFolder, guestNames] of Object.entries(activityGuestMap)) {
            const targetAct = actByFolder[actFolder];

            if (!targetAct) {
                // if (onLog) onLog(`⚠️ 跳过(活动不存在): ${actFolder}`);
                continue;
            }

            const speakerIds = [];
            const debugNames = [];

            for (const guestName of guestNames) {
                const cleanName = guestName.trim();
                const guestId = guestMap[cleanName.toLowerCase()];

                if (guestId) {
                    speakerIds.push(guestId);
                    debugNames.push(cleanName);
                    matchedGuestCount++;
                } else {
                    notFoundGuests.push(`${cleanName} (${actFolder})`);
                }
            }

            // 去重
            const uniqueSpeakers = [...new Set(speakerIds)];

            if (uniqueSpeakers.length > 0) {
                await db.collection('activities').doc(targetAct._id).update({
                    speakers: uniqueSpeakers
                });
                updatedCount++;
                if (onLog) onLog(`✅ ${actFolder} "${targetAct.title.substring(0, 20)}..." -> 绑定 ${uniqueSpeakers.length} 人 [${debugNames.slice(0, 3).join(', ')}${debugNames.length > 3 ? '...' : ''}]`);
            }
        }

        if (notFoundGuests.length > 0 && onLog) {
            onLog(`⚠️ 未在数据库找到的嘉宾 (${notFoundGuests.length}): ${notFoundGuests.slice(0, 5).join(', ')}...`);
        }

        return {
            success: true,
            updatedCount,
            matchedGuestCount
        };

    } catch (e) {
        console.error(e);
        return { success: false, error: e.message };
    }
}

/**
 * 仅修复活动海报图片 (保持原样)
 */
import { sourceActivityMap } from '../data/source-activity-map.js';

export async function linkActivityPostersOnly(onLog) {
    try {
        if (onLog) onLog(`开始修复海报: 扫描 ${sourceActivityMap.length} 个本地源...`);

        const resA = await db.collection('activities').limit(500).get();
        const existingActivities = resA.result.data;
        const actMap = {};
        existingActivities.forEach(a => actMap[a.title] = a);

        let updatedCount = 0;

        for (const source of sourceActivityMap) {
            const title = source.title;
            const targetAct = actMap[title];

            if (targetAct && source.dir) {
                try {
                    const num = source.dir.split('_')[1];
                    const baseUrl = 'https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/activity-temp';

                    const coverUrl = `${baseUrl}/activity_${num}_cover.jpg`;
                    const carouselImages = [coverUrl];

                    await db.collection('activities').doc(targetAct._id).update({
                        cover_image: coverUrl,
                        images: carouselImages
                    });

                    updatedCount++;
                } catch (e) {
                    // ignore format error
                }
            }
        }

        return { success: true, count: updatedCount };
    } catch (e) {
        return { success: false, error: e.message };
    }
}
