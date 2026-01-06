/**
 * Activity Poster Generator
 */

export default function usePosterGenerator() {

    const generateActivityPoster = async (activity, referrerId, instance, userInfo) => {
        if (!activity) return { success: false, message: '活动信息为空' }

        return await generatePoster({
            id: activity._id,
            title: activity.title,
            cover: activity.cover_image || (activity.images && activity.images[0]) || '',
            qrcodeParams: {
                activityId: activity._id,
                referrerId: referrerId
            },
            userInfo,
            type: 'activity' // activity or product
        }, instance)
    }

    const generateProductPoster = async (product, referrerId, instance, userInfo) => {
        if (!product) return { success: false, message: '产品信息为空' }

        return await generatePoster({
            id: product._id,
            title: product.name,
            cover: product.cover_image || product.coverImage || '',
            qrcodeParams: {
                productId: product._id,
                referrerId: referrerId
            },
            userInfo,
            type: 'product'
        }, instance)
    }

    const generatePoster = async (data, instance) => {
        uni.showLoading({ title: '生成海报中...', mask: true })

        try {
            // 1. Get QR Code from Cloud
            const appMain = uniCloud.importObject('app-main')

            let qrRes;
            if (data.type === 'product') {
                // Assuming we add a new method or use a generic one. 
                // Let's assume we will use a new method or parameter for products
                qrRes = await appMain.getProductShareQrcode(data.qrcodeParams)
            } else {
                qrRes = await appMain.getShareQrcode(data.qrcodeParams)
            }

            if (qrRes.code !== 0 || !qrRes.data.qrcode_url) {
                throw new Error(qrRes.message || '获取二维码失败')
            }

            const qrUrl = qrRes.data.qrcode_url

            // 2. Download Images (Cover & QR)
            const coverUrl = data.cover

            if (!coverUrl) {
                throw new Error('暂无封面图')
            }

            console.log('[Poster] Downloads:', { coverUrl, qrUrl })

            // Get Image Info for Cover to calculate Aspect Fit
            const [coverInfo, qrFile] = await Promise.all([
                getImageInfo(coverUrl),
                downloadFile(qrUrl)
            ])


            const coverFile = coverInfo.path

            // Canvas width fixed - Scaled Up for Quality
            // Previous: 300 -> New: 600
            const width = 600

            // Calculate Cover Height to Fit Width (No Crop)
            const imgAspect = coverInfo.width / coverInfo.height
            const coverHeight = width / imgAspect

            // Info Area Height (Compact Layout)
            // Previous: 280 -> New: 220
            const infoHeight = 220

            // Total Dynamic Height
            const height = coverHeight + infoHeight

            // 3. Draw on Canvas
            const ctx = uni.createCanvasContext('posterCanvas', instance)

            // Background
            ctx.fillStyle = '#FFFFFF'
            ctx.fillRect(0, 0, width, height)

            // Cover Image (Top) - Fit Width
            ctx.drawImage(coverFile, 0, 0, width, coverHeight)

            // QR Code (Bottom Right)
            // Size: 160
            const qrSize = 160
            const qrX = width - qrSize - 40 // Margin 40
            // Vertical: Bottom align with 30px margin (tighter than 40)
            const qrY = height - qrSize - 30
            ctx.drawImage(qrFile, qrX, qrY, qrSize, qrSize)

            // Texts
            ctx.setFillStyle('#333333')
            // Font: 32
            ctx.setFontSize(32)
            ctx.font = 'bold 32px sans-serif'

            // Title
            const title = data.title || '未命名'
            // Top Padding: Reduced from 64 to 50
            // Vertical position relative to cover bottom
            const titleY = coverHeight + 50
            drawTextWrapped(ctx, title, 40, titleY, width - qrSize - 80, 44)

            // Inviter & Date
            // Font: 24
            ctx.setFontSize(24)
            ctx.setFillStyle('#666666')
            ctx.font = 'normal 24px sans-serif'

            // Inviter/Date Block - Bottom Left
            // Bring them up slightly to avoid too much bottom space

            // Current Date
            const today = new Date()
            const dateStr = `${today.getFullYear()}.${(today.getMonth() + 1).toString().padStart(2, '0')}.${today.getDate().toString().padStart(2, '0')}`
            // Position: Bottom - 40px
            ctx.fillText(dateStr, 40, height - 40)

            // Inviter Name
            // Position: Above Date (GAP 32px)
            const nickname = (data.userInfo && data.userInfo.nickname) ? data.userInfo.nickname : '好友'
            ctx.fillText(`邀请人: ${nickname}`, 40, height - 40 - 32)

            // Wrap canvas drawing in a Promise
            return new Promise((resolve, reject) => {
                ctx.draw(false, () => {
                    setTimeout(() => {
                        uni.canvasToTempFilePath({
                            canvasId: 'posterCanvas',
                            width: width,
                            height: height,
                            destWidth: width * 2, // 1200px Wide - High Res
                            destHeight: height * 2,
                            fileType: 'jpg',
                            quality: 1, // Max quality
                            success: (res) => {
                                uni.hideLoading()
                                resolve({ success: true, tempFilePath: res.tempFilePath })
                            },
                            fail: (err) => {
                                console.error('[Poster] Export Failed:', err)
                                uni.hideLoading()
                                resolve({ success: false, message: '生成图片失败' })
                            }
                        }, instance)
                    }, 300)
                })
            })

        } catch (e) {
            console.error('[Poster] Error:', e)
            uni.hideLoading()
            return { success: false, message: e.message || '生成失败' }
        }
    }

    const downloadFile = (url) => {
        return new Promise((resolve, reject) => {
            uni.downloadFile({
                url: url,
                success: (res) => {
                    if (res.statusCode === 200) resolve(res.tempFilePath)
                    else reject(new Error('Download failed'))
                },
                fail: (err) => reject(err)
            })
        })
    }

    // Get Image Info (Size + Path)
    const getImageInfo = (url) => {
        return new Promise((resolve, reject) => {
            uni.getImageInfo({
                src: url,
                success: (res) => resolve(res),
                fail: (err) => reject(err)
            })
        })
    }

    const drawTextWrapped = (ctx, text, x, y, maxWidth, lineHeight) => {
        if (!text) return
        let arrText = text.split('');
        let line = '';
        let lineCount = 0;

        for (let n = 0; n < arrText.length; n++) {
            let testLine = line + arrText[n];
            let metrics = ctx.measureText(testLine);
            let testWidth = metrics.width;
            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, x, y);
                line = arrText[n];
                // Check if this line exceeds 2 lines limit inside loop to stop drawing?
                // The original logic handles line break.
                y += lineHeight;
                lineCount++;
                if (lineCount >= 2) {
                    if (n < arrText.length - 1) {
                        ctx.fillText(line + '...', x, y);
                        return;
                    }
                    break;
                }
            } else {
                line = testLine;
            }
        }
        if (lineCount < 2) ctx.fillText(line, x, y);
    }

    return {
        generateActivityPoster,
        generateProductPoster
    }
}
