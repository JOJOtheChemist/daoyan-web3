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

    const generateInvitePoster = async (referrerId, instance, userInfo) => {
        return await generatePoster({
            id: referrerId,
            title: '道衍Web3 - 科技与创新的未来',
            cover: '', // No cover for invite, will use brand style
            qrcodeParams: {
                id: referrerId
            },
            userInfo,
            type: 'invite'
        }, instance)
    }

    const generatePoster = async (data, instance) => {
        uni.showLoading({ title: '生成海报中...', mask: true })

        try {
            // 1. Get QR Code from Cloud
            const appMain = uniCloud.importObject('app-main')

            let qrRes;
            if (data.type === 'product') {
                qrRes = await appMain.getProductShareQrcode(data.qrcodeParams)
            } else if (data.type === 'invite') {
                qrRes = await appMain.generateShareQrcode(data.qrcodeParams)
            } else {
                qrRes = await appMain.getShareQrcode(data.qrcodeParams)
            }

            if (qrRes.code !== 0 || !qrRes.data.qrcode_url) {
                throw new Error(qrRes.message || '获取二维码失败')
            }

            const qrUrl = qrRes.data.qrcode_url

            // 2. Download Images (Cover & QR)
            const coverUrl = data.cover
            const qrFile = await downloadFile(qrUrl)

            let coverFile = null
            let coverInfo = null

            if (coverUrl) {
                coverInfo = await getImageInfo(coverUrl)
                coverFile = coverInfo.path
            }

            // Canvas width fixed - Scaled Up for Quality
            const width = 600
            let coverHeight = 0

            if (coverFile && coverInfo) {
                const imgAspect = coverInfo.width / coverInfo.height
                coverHeight = width / imgAspect
            } else {
                // If no cover, use a fixed header area with branding
                coverHeight = 400
            }

            // Info Area Height (Compact Layout)
            const infoHeight = 220
            const height = coverHeight + infoHeight

            // 3. Draw on Canvas
            const ctx = uni.createCanvasContext('posterCanvas', instance)

            // Background
            ctx.fillStyle = '#FFFFFF'
            ctx.fillRect(0, 0, width, height)

            if (coverFile) {
                // Cover Image (Top) - Fit Width
                ctx.drawImage(coverFile, 0, 0, width, coverHeight)
            } else {
                // Default Brand Style
                // Gradient or Solid with Logo
                const gradient = ctx.createLinearGradient(0, 0, 0, coverHeight)
                gradient.addColorStop(0, '#050505')
                gradient.addColorStop(1, '#1A1A1A')
                ctx.fillStyle = gradient
                ctx.fillRect(0, 0, width, coverHeight)

                // Draw some abstract orbs like in index.vue
                ctx.save()
                ctx.beginPath()
                ctx.arc(width * 0.8, coverHeight * 0.3, 150, 0, Math.PI * 2)
                ctx.fillStyle = 'rgba(204, 255, 0, 0.15)'
                ctx.fill()

                ctx.beginPath()
                ctx.arc(width * 0.2, coverHeight * 0.7, 120, 0, Math.PI * 2)
                ctx.fillStyle = 'rgba(58, 65, 198, 0.15)'
                ctx.fill()
                ctx.restore()

                // Draw Title and Subtitle in brand area
                ctx.setFillStyle('#F9C830')
                ctx.setFontSize(48)
                ctx.font = 'bold 48px sans-serif'
                ctx.fillText('道衍Web3', 60, coverHeight / 2 - 20)

                ctx.setFillStyle('#FFFFFF')
                ctx.setFontSize(24)
                ctx.font = 'normal 24px sans-serif'
                ctx.fillText('探索科技与创新的未来 ✨', 60, coverHeight / 2 + 30)
            }

            // QR Code (Bottom Right)
            const qrSize = 160
            const qrX = width - qrSize - 40
            const qrY = height - qrSize - 30
            ctx.drawImage(qrFile, qrX, qrY, qrSize, qrSize)

            // Texts
            ctx.setFillStyle('#333333')
            ctx.setFontSize(32)
            ctx.font = 'bold 32px sans-serif'

            // Title
            const title = data.title || '邀请你体验'
            const titleY = coverHeight + 50
            drawTextWrapped(ctx, title, 40, titleY, width - qrSize - 80, 44)

            // Inviter & Date
            ctx.setFontSize(24)
            ctx.setFillStyle('#666666')
            ctx.font = 'normal 24px sans-serif'

            const today = new Date()
            const dateStr = `${today.getFullYear()}.${(today.getMonth() + 1).toString().padStart(2, '0')}.${today.getDate().toString().padStart(2, '0')}`
            ctx.fillText(dateStr, 40, height - 40)

            const nickname = (data.userInfo && data.userInfo.nickname) ? data.userInfo.nickname : '好友'
            ctx.fillText(`邀请人: ${nickname}`, 40, height - 40 - 32)

            return new Promise((resolve, reject) => {
                ctx.draw(false, () => {
                    setTimeout(() => {
                        uni.canvasToTempFilePath({
                            canvasId: 'posterCanvas',
                            width: width,
                            height: height,
                            destWidth: width * 2,
                            destHeight: height * 2,
                            fileType: 'jpg',
                            quality: 1,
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
        generateProductPoster,
        generateInvitePoster
    }
}
