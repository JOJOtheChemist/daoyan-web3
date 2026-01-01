/**
 * 更新专家/嘉宾信息
 */
import { guest_profiles } from '../data/guest-profiles.js';

const db = uniCloud.database();

/**
 * 辅助函数:上传本地图片到云存储
 */
async function uploadLocalImage(localPath) {
    try {
        console.log('正在处理图片:', localPath);

        // 1. 获取图片 Blob
        const response = await fetch(localPath);
        const blob = await response.blob();

        // 2. 生成文件名
        const ext = localPath.split('.').pop();
        const filename = `expert_${Date.now()}_${Math.random().toString(36).substr(2)}.${ext}`;

        // 3. 上传到云存储
        const res = await uniCloud.uploadFile({
            filePath: localPath, // 在H5/小程序环境下通常可以直接传路径,或者用 file 对象
            cloudPath: `avatars/${filename}`,
            fileType: 'image'
        });

        console.log('上传成功:', res.fileID);
        return res.fileID;
    } catch (e) {
        console.error('上传图片失败:', localPath, e);
        return localPath; // 如果失败,保留原路径
    }
}

/**
 * 专门更新专家/嘉宾信息 (带自动上传功能)
 */
export async function updateExperts() {
    try {
        // 先清空原有的专家信息
        await db.collection('guest_profiles').where('_id != ""').remove();

        // 处理图片上传
        const profilesToInsert = [];
        for (const profile of guest_profiles) {
            // 深拷贝对象
            const newProfile = { ...profile };

            // 检查是否为本地静态资源路径
            if (newProfile.avatar && newProfile.avatar.startsWith('/static/')) {
                // 只有在 H5 或 小程序端运行时才能上传
                // 注意:由于 uniCloud.uploadFile 在不同环境行为不同,这里尝试直接上传
                // 如果是在 HBuilderX 内置浏览器运行,/static 路径是可访问的
                newProfile.avatar = await uploadLocalImage(newProfile.avatar);
            }
            profilesToInsert.push(newProfile);
        }

        // 重新插入
        const res = await db.collection('guest_profiles').add(profilesToInsert);
        return {
            success: true,
            count: guest_profiles.length
        };
    } catch (e) {
        console.error('Update Experts Error:', e);
        return { success: false, error: e.message };
    }
}
