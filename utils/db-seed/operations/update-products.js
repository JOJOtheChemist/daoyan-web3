/**
 * 更新产品数据
 */
import { products } from '../data/products.js';
import { guest_profiles } from '../data/guest-profiles.js';

const db = uniCloud.database();

/**
 * 专门更新产品数据 (包含创始人关联)
 */
export async function updateProducts() {
    try {
        console.log('开始关联并更新产品数据...');

        // 1. 确保专家信息存在
        let res = await db.collection('guest_profiles').limit(100).get();
        let guests = res.result.data;

        if (!guests || guests.length === 0) {
            console.log('专家库为空,强制初始化专家数据...');
            await db.collection('guest_profiles').add(guest_profiles);
            res = await db.collection('guest_profiles').limit(100).get();
            guests = res.result.data;
        }

        const alex = guests.find(g => g.name === 'Alex Chen');
        const sarah = guests.find(g => g.name === 'Sarah Wu');

        let linkInfo = '未能匹配专家';
        if (alex && sarah) {
            linkInfo = `成功匹配: Alex(${alex._id}), Sarah(${sarah._id})`;
            // 给特定的产品分配创始人 (通过名字匹配更安全)
            const chatGPT = products.find(p => p.name === 'ChatGPT Plus');
            const mj = products.find(p => p.name === 'Midjourney');

            if (chatGPT) chatGPT.founders = [alex._id, sarah._id];
            if (mj) mj.founders = [alex._id, sarah._id];
            console.log('产品创始人关联成功');
        } else {
            console.error('专家匹配失败:', { hasAlex: !!alex, hasSarah: !!sarah });
        }

        // 2. 清空并重新插入产品
        await db.collection('products').where('_id != ""').remove();

        // 注意:这里需要深拷贝一份 products,防止多次运行时的内存污染
        const productsToInsert = JSON.parse(JSON.stringify(products));
        await db.collection('products').add(productsToInsert);

        return {
            success: true,
            count: productsToInsert.length,
            linkInfo: linkInfo
        };
    } catch (e) {
        console.error('Update Products Error:', e);
        return { success: false, error: e.message };
    }
}
