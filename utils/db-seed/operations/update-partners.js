/**
 * 更新合作伙伴数据
 */
import { partners } from '../data/partners.js';

const db = uniCloud.database();

/**
 * 专门更新合作伙伴 Logo
 */
export async function updatePartners() {
    try {
        // 先清空原有的合作伙伴数据
        // 注意:这里使用 delete() 而不是 remove() 因为是在客户端 JQL 模式下
        await db.collection('partners').where('_id != ""').remove();

        // 重新插入
        const res = await db.collection('partners').add(partners);
        return {
            success: true,
            count: partners.length
        };
    } catch (e) {
        console.error('Update Partners Error:', e);
        return { success: false, error: e.message };
    }
}
