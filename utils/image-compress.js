/**
 * 图片压缩工具函数
 * 用于在上传前压缩图片，减少云存储空间占用和上传时间
 */

/**
 * 压缩图片
 * @param {String} filePath 图片临时路径
 * @param {Object} options 压缩选项
 * @param {Number} options.quality 压缩质量 0-100，默认80
 * @param {Number} options.maxWidth 最大宽度（像素），默认1920
 * @returns {Promise<String>} 压缩后的临时路径
 */
export async function compressImage(filePath, options = {}) {
    const {
        quality = 80,
        maxWidth = 1920
    } = options;

    try {
        // 获取图片信息
        const imageInfo = await uni.getImageInfo({
            src: filePath
        });

        // 如果图片宽度小于maxWidth且质量已经较好，直接返回
        if (imageInfo.width <= maxWidth && quality >= 90) {
            return filePath;
        }

        // 压缩图片
        const compressResult = await uni.compressImage({
            src: filePath,
            quality,
            // 如果图片宽度超过maxWidth，按比例缩放
            ...(imageInfo.width > maxWidth ? {
                compressedWidth: maxWidth,
                compressedHeight: Math.floor(imageInfo.height * (maxWidth / imageInfo.width))
            } : {})
        });

        return compressResult.tempFilePath;
    } catch (error) {
        console.error('图片压缩失败:', error);
        // 压缩失败时返回原图片路径
        return filePath;
    }
}

/**
 * 压缩Logo图片（正方形，更小尺寸）
 * @param {String} filePath 图片临时路径
 * @returns {Promise<String>} 压缩后的临时路径
 */
export async function compressLogo(filePath) {
    return compressImage(filePath, {
        quality: 85,
        maxWidth: 512  // Logo通常不需要很大
    });
}

/**
 * 压缩封面图片
 * @param {String} filePath 图片临时路径
 * @returns {Promise<String>} 压缩后的临时路径
 */
export async function compressCover(filePath) {
    return compressImage(filePath, {
        quality: 80,
        maxWidth: 1920
    });
}

/**
 * 获取文件大小（MB）
 * @param {String} filePath 文件路径
 * @returns {Promise<Number>} 文件大小（MB）
 */
export async function getFileSizeMB(filePath) {
    try {
        const fileInfo = await uni.getFileInfo({
            filePath
        });
        return (fileInfo.size / 1024 / 1024).toFixed(2);
    } catch (error) {
        console.error('获取文件大小失败:', error);
        return 0;
    }
}
