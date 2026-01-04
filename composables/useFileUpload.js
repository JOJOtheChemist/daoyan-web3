/**
 * 文件上传Composable
 * 处理图片和文件上传，包含压缩、重试和进度显示
 */

/**
 * 上传图片（带压缩）
 */
export async function uploadImage(cloudPath) {
    return new Promise((resolve, reject) => {
        uni.chooseImage({
            count: 1,
            sizeType: ['original'],
            success: async (res) => {
                let tempPath = res.tempFilePaths[0];
                uni.showLoading({ title: '压缩上传中...', mask: true });

                try {
                    // 压缩图片
                    const compressRes = await uni.compressImage({
                        src: tempPath,
                        quality: 80
                    });
                    tempPath = compressRes.tempFilePath;

                    // 上传到云存储
                    const result = await uniCloud.uploadFile({
                        filePath: tempPath,
                        cloudPath
                    });

                    uni.hideLoading();
                    uni.showToast({ title: '上传成功', icon: 'success' });
                    resolve(result.fileID);
                } catch (e) {
                    uni.hideLoading();
                    console.error('图片上传失败:', e);
                    uni.showToast({ title: '上传失败', icon: 'none' });
                    reject(e);
                }
            },
            fail: reject
        });
    });
}

/**
 * 上传文件（带重试逻辑）
 */
export async function uploadFileWithRetry(filePath, cloudPath, maxRetries = 2) {
    let retries = 0;

    while (retries <= maxRetries) {
        try {
            const title = retries > 0
                ? `重试上传 ${retries}/${maxRetries}`
                : '上传文件中';

            uni.showLoading({ title, mask: true });

            const result = await new Promise((resolve, reject) => {
                const uploadTask = uniCloud.uploadFile({
                    filePath,
                    cloudPath,
                    success: resolve,
                    fail: reject
                });

                // 监听上传进度
                if (uploadTask && typeof uploadTask.onProgressUpdate === 'function') {
                    uploadTask.onProgressUpdate((res) => {
                        if (res.progress > 0) {
                            uni.showLoading({
                                title: `${title} ${res.progress}%`,
                                mask: true
                            });
                        }
                    });
                }
            });

            uni.hideLoading();
            return result;

        } catch (e) {
            uni.hideLoading(); // 确保先关闭加载框

            const errorMsg = (e.message || '').toLowerCase();
            const isTimeout = errorMsg.includes('timeout');
            const isHangUp = errorMsg.includes('socket hang up') || errorMsg.includes('hang up');

            console.error(`上传失败 (尝试 ${retries + 1}/${maxRetries + 1}):`,
                isTimeout ? '超时' : (isHangUp ? '网络连接中断' : e));

            retries++;

            if (retries > maxRetries) {
                throw e;
            }

            // 显示重试提示，如果是hang up等网络问题，等久一点 (3秒)
            const delay = isHangUp ? 3000 : 1500;
            await new Promise(resolve => {
                uni.showToast({
                    title: isHangUp ? `网络中断，${retries}秒后重试...` : (isTimeout ? `网络超时，${retries}秒后重试...` : `上传失败，${retries}秒后重试...`),
                    icon: 'none',
                    duration: delay,
                    success: () => setTimeout(resolve, delay)
                });
            });
        }
    }
}

/**
 * 选择并上传BP文件
 */
export async function chooseBPFile() {
    return new Promise((resolve, reject) => {
        // #ifdef MP-WEIXIN
        wx.chooseMessageFile({
            count: 1,
            type: 'file',
            extension: ['pdf'],
            success: async (res) => {
                const file = res.tempFiles[0];

                // 检查文件大小 (15MB)
                const maxSize = 15 * 1024 * 1024;
                if (file.size > maxSize) {
                    uni.showModal({
                        title: '文件过大',
                        content: `文件大小 ${(file.size / 1024 / 1024).toFixed(2)}MB，超过15MB限制。请压缩后重试。`,
                        showCancel: false
                    });
                    reject(new Error('文件过大'));
                    return;
                }

                try {
                    // 清理文件名中的非标准字符 (空格、中文等)
                    const safeName = file.name.replace(/[^\x00-\x7F]/g, '_').replace(/\s+/g, '_');
                    const cloudPath = `product-bp/${Date.now()}-${safeName}`;

                    console.log('开始上传BP文件:', { originalName: file.name, safeName, cloudPath });

                    const result = await uploadFileWithRetry(
                        file.path,
                        cloudPath
                    );

                    uni.showToast({ title: '上传成功', icon: 'success' });
                    resolve({
                        fileID: result.fileID,
                        fileName: file.name
                    });
                } catch (e) {
                    console.error('BP文件上传失败:', e);
                    uni.showToast({
                        title: '上传失败，请检查网络后重试',
                        icon: 'none',
                        duration: 2000
                    });
                    reject(e);
                }
            },
            fail: reject
        });
        // #endif

        // #ifndef MP-WEIXIN
        uni.showToast({ title: '当前平台暂不支持文件选择', icon: 'none' });
        reject(new Error('平台不支持'));
        // #endif
    });
}
