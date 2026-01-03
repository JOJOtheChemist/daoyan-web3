/**
 * 清理重复嘉宾数据
 */
const db = uniCloud.database();

export async function removeDuplicateGuests(onLog) {
    try {
        if (onLog) onLog('开始扫描重复嘉宾数据 (Limit: 3000)...');
        const res = await db.collection('guest_profiles').limit(1000).get();
        let allGuests = res.result.data;
        if (allGuests.length === 1000) {
            const res2 = await db.collection('guest_profiles').skip(1000).limit(1000).get();
            allGuests = allGuests.concat(res2.result.data);
            if (res2.result.data.length === 1000) {
                const res3 = await db.collection('guest_profiles').skip(2000).limit(1000).get();
                allGuests = allGuests.concat(res3.result.data);
            }
        }
        if (onLog) onLog(`共获取到 ${allGuests.length} 条嘉宾记录`);

        const groups = {};
        allGuests.forEach(g => {
            if (!g.name) return;
            const normalizedName = g.name.trim();
            const key = normalizedName;
            if (!groups[key]) groups[key] = [];
            groups[key].push(g);
        });

        let removedCount = 0;
        let updatedActivityCount = 0;

        for (const name in groups) {
            const list = groups[name];
            if (name.includes('Job') && onLog) {
                onLog(`[Debug] 发现名字包含 Job 的分组: "${name}" 有 ${list.length} 条记录`);
            }
            if (list.length > 1) {
                if (onLog) onLog(`发现重复嘉宾: "${name}" (共 ${list.length} 条)`);
                list.sort((a, b) => (a.created_at || 0) - (b.created_at || 0));
                const master = list[0];
                const duplicates = list.slice(1);

                if (!master.avatar && duplicates.some(d => d.avatar)) {
                    const donor = duplicates.find(d => d.avatar);
                    if (onLog) onLog(`  > 主记录缺失头像，从副本(${donor._id})合并头像`);
                    await db.collection('guest_profiles').doc(master._id).update({
                        avatar: donor.avatar
                    });
                    master.avatar = donor.avatar;
                }

                const duplicateIds = duplicates.map(d => d._id);
                const actsRes = await db.collection('activities')
                    .where({
                        speakers: db.command.in(duplicateIds)
                    })
                    .get();

                const actsToUpdate = actsRes.result.data;
                if (actsToUpdate.length > 0) {
                    if (onLog) onLog(`  > 发现 ${actsToUpdate.length} 个关联活动需要迁移关联...`);
                    for (const act of actsToUpdate) {
                        let newSpeakers = act.speakers.map(sid => {
                            return duplicateIds.includes(sid) ? master._id : sid;
                        });
                        newSpeakers = [...new Set(newSpeakers)];
                        await db.collection('activities').doc(act._id).update({
                            speakers: newSpeakers
                        });
                        updatedActivityCount++;
                    }
                }

                for (const dup of duplicates) {
                    await db.collection('guest_profiles').doc(dup._id).remove();
                    removedCount++;
                }
                if (onLog) onLog(`  > 已合并保留: ${master._id}, 删除了 ${duplicates.length} 条副本`);
            }
        }

        return { success: true, removedCount, updatedActivityCount };
    } catch (e) {
        console.error('Deduplicate Error:', e);
        return { success: false, error: e.message };
    }
}

export async function checkGuestData(nameKeyword, onLog) {
    try {
        if (onLog) onLog(`正在数据库中搜索包含 "${nameKeyword}" 的嘉宾...`);
        const db = uniCloud.database();
        const res = await db.collection('guest_profiles')
            .where({ name: new RegExp(nameKeyword, 'i') })
            .get();
        const guests = res.result.data;
        if (onLog) onLog(`搜索结果: 找到 ${guests.length} 条记录`);
        const details = guests.map(g => ({
            id: g._id, name: g.name, type: g.type, order: g.order, identities: g.identities
        }));
        return { success: true, count: guests.length, guests: details };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

export async function fixGuestTypes(onLog) {
    try {
        if (onLog) onLog('开始扫描并修复 Type 字段类型 (确保为数组)...');
        const db = uniCloud.database();
        const res = await db.collection('guest_profiles').limit(1000).get();
        let count = 0;

        for (const g of res.result.data) {
            let needUpdate = false;
            let newType = g.type;

            if (typeof g.type === 'string') {
                newType = [g.type];
                needUpdate = true;
            } else if (!g.type) {
                newType = ['expert'];
                needUpdate = true;
            }

            let newOrder = g.order;
            if (g.order === undefined || g.order === null) {
                newOrder = 0;
                needUpdate = true;
            }

            if (needUpdate) {
                if (onLog) onLog(`修复数据: ${g.name} (Type: ${JSON.stringify(g.type)} -> ${JSON.stringify(newType)})`);
                await db.collection('guest_profiles').doc(g._id).update({
                    type: newType, order: newOrder
                });
                count++;
            }
        }
        return { success: true, count };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

/**
 * 修复工具：基于内容匹配的活动关联 (Content-Based Matching)
 * 遍历所有活动，如果活动的标题、描述或议程中包含了嘉宾的名字，
 * 则将该嘉宾自动关联到该活动。
 */
export async function ensureGuestActivities(onLog) {
    try {
        const db = uniCloud.database();
        if (onLog) onLog('开始基于内容匹配 (Content Matching) 检查活动关联...');

        // 1. 获取所有嘉宾
        let guests = [];
        const resG = await db.collection('guest_profiles').limit(1000).get();
        guests = resG.result.data;
        // Simple pagination for >1000
        if (guests.length === 1000) {
            const resG2 = await db.collection('guest_profiles').skip(1000).limit(1000).get();
            guests = guests.concat(resG2.result.data);
        }
        if (onLog) onLog(`当前嘉宾总数: ${guests.length}`);

        // 2. 获取所有活动
        let activities = [];
        const resA = await db.collection('activities').limit(100).get();
        activities = resA.result.data;
        if (onLog) onLog(`当前活动总数: ${activities.length}`);

        if (activities.length === 0) {
            return { success: false, error: '没有活动数据' };
        }

        let fixedCount = 0;
        const modifiedActivities = new Set();

        // 3. 遍历活动，扫描文本
        for (let i = 0; i < activities.length; i++) {
            const act = activities[i];

            // 构建搜索文本池 (Search Blob)
            const title = act.title || '';
            const desc = act.description || '';
            const agenda = JSON.stringify(act.agenda || []);
            const searchBlob = (title + desc + agenda).toLowerCase(); // Case insensitive

            // 确保 speakers 数组存在
            if (!act.speakers) act.speakers = [];
            let actModified = false;

            // 4. 遍历嘉宾，检查名字是否存在于文本中
            for (const guest of guests) {
                if (!guest.name) continue;

                const guestName = guest.name.trim();

                // 跳过名字太短的，避免误判 (e.g. "Li", "A")
                if (guestName.length < 2) continue;

                // 检查名字是否在活动内容中
                if (searchBlob.includes(guestName.toLowerCase())) {
                    // 检查是否已经在 speakers 列表里
                    if (!act.speakers.includes(guest._id)) {
                        act.speakers.push(guest._id);
                        actModified = true;
                        fixedCount++;
                        if (onLog) onLog(`  > [匹配成功] 嘉宾 "${guest.name}" 出现在活动 "${act.title}" 中，已自动关联。`);
                    }
                }
            }

            if (actModified) {
                modifiedActivities.add(i);
            }
        }

        // 5. 保存修改
        if (modifiedActivities.size > 0) {
            if (onLog) onLog(`正在保存修改... (涉及 ${modifiedActivities.size} 个活动)`);
            for (const index of modifiedActivities) {
                const act = activities[index];
                await db.collection('activities').doc(act._id).update({
                    speakers: act.speakers
                });
            }
        } else {
            if (onLog) onLog('未发现遗漏的关联 (没有在活动文本中找到未关联的嘉宾名字)。');
        }

        if (onLog) onLog(`✅ 修复完成！新增了 ${fixedCount} 个关联。`);
        return { success: true, fixedCount };

    } catch (e) {
        return { success: false, error: e.message };
    }
}
