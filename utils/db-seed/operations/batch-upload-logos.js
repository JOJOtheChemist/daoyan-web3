/**
 * 批量上传合作伙伴 Logo 到云存储的工具函数
 */

// 文件名到合作伙伴名称的映射
const logoFileMapping = {
    '九块积木rgb黑白.png': '九块积木',
    '车库咖啡logo-白色透明.png': '车库咖啡',
    '索亚普 标志_transparent.png': '索亚普',
    '易佰众创.png': '易佰众创',
    '企宣-金砖公司简称（全+英文）.png': '金砖传媒',
    '中关村logo.png': '中关村创业大街',
    '由外logo.png': '由外'
};

/**
 * 批量上传 logos-temp 目录下的所有 logo 文件
 * 这个函数会在客户端调用，上传文件到云存储
 */
export async function batchUploadLogosFromTemp() {
    const results = [];
    const logoUpdates = [];

    try {
        // 遍历所有映射的文件
        for (const [filename, partnerName] of Object.entries(logoFileMapping)) {
            const localPath = `/static/logos-temp/${filename}`;

            try {
                console.log(`正在上传: ${partnerName} - ${filename}`);

                // 生成云存储路径
                const ext = filename.split('.').pop();
                const timestamp = Date.now();
                const cloudPath = `logos/${partnerName}_${timestamp}.${ext}`;

                // 上传到云存储
                const uploadResult = await uniCloud.uploadFile({
                    filePath: localPath,
                    cloudPath: cloudPath,
                    fileType: 'image'
                });

                console.log(`上传成功: ${partnerName} -> ${uploadResult.fileID}`);

                results.push({
                    partnerName,
                    filename,
                    success: true,
                    fileID: uploadResult.fileID
                });

                logoUpdates.push({
                    name: partnerName,
                    logo: uploadResult.fileID
                });

            } catch (error) {
                console.error(`上传失败: ${partnerName}`, error);
                results.push({
                    partnerName,
                    filename,
                    success: false,
                    error: error.message
                });
            }
        }

        return {
            success: true,
            results,
            logoUpdates,
            total: Object.keys(logoFileMapping).length
        };

    } catch (error) {
        console.error('批量上传失败:', error);
        return {
            success: false,
            error: error.message
        };
    }
}
