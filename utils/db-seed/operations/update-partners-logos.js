/**
 * 上传合作伙伴Logo到云存储并更新数据库
 */
const db = uniCloud.database();

/**
 * 上传单个logo文件到云存储
 * @param {Object} file - 文件对象 (从 uni.chooseImage 获取)
 * @param {String} partnerName - 合作伙伴名称,用于生成文件名
 */
export async function uploadLogoFile(file, partnerName) {
    try {
        console.log('正在上传logo:', partnerName);

        // 生成云存储路径
        const ext = file.name ? file.name.split('.').pop() : 'png';
        const timestamp = Date.now();
        const cloudPath = `logos/${partnerName}_${timestamp}.${ext}`;

        // 上传到云存储
        const uploadResult = await uniCloud.uploadFile({
            filePath: file.path,
            cloudPath: cloudPath,
            fileType: 'image'
        });

        console.log('上传成功:', uploadResult.fileID);
        return {
            success: true,
            fileID: uploadResult.fileID,
            cloudPath: cloudPath
        };
    } catch (error) {
        console.error('上传logo失败:', partnerName, error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * 批量更新合作伙伴logo URL
 * @param {Array} logoUpdates - 格式: [{ name: '合作伙伴名称', logo: 'cloud://...' }]
 */
export async function updatePartnersLogos(logoUpdates) {
    try {
        const results = [];

        for (const update of logoUpdates) {
            // 查找对应的合作伙伴记录
            const partner = await db.collection('partners')
                .where({ name: update.name })
                .get();

            if (partner.data && partner.data.length > 0) {
                // 更新logo字段
                const updateResult = await db.collection('partners')
                    .doc(partner.data[0]._id)
                    .update({
                        logo: update.logo
                    });

                results.push({
                    name: update.name,
                    success: true,
                    updated: updateResult.updated
                });
            } else {
                results.push({
                    name: update.name,
                    success: false,
                    error: '未找到对应的合作伙伴记录'
                });
            }
        }

        return {
            success: true,
            results: results,
            total: logoUpdates.length
        };
    } catch (error) {
        console.error('批量更新logo失败:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * 获取所有合作伙伴信息(用于上传页面显示)
 */
export async function getAllPartners() {
    try {
        const result = await db.collection('partners')
            .orderBy('order', 'desc')
            .get();

        return {
            success: true,
            data: result.data
        };
    } catch (error) {
        console.error('获取合作伙伴列表失败:', error);
        return {
            success: false,
            error: error.message
        };
    }
}
