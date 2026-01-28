<template>
	<view class="page">
		<view class="header">
			<view class="back-btn" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="title">收款二维码</text>
		</view>

		<view class="container">
			<view class="card">
				<view class="card-title">我的提现收款码</view>
				<view class="card-subtitle">上传微信或支付宝收款码，方便管理员转账</view>
				
				<view class="qr-box" @click="handleUpload">
					<image v-if="paymentQrcode" :src="paymentQrcode" mode="aspectFit" class="qr-img" />
					<view v-else class="placeholder">
						<text class="plus">+</text>
						<text class="tip">点击上传收款码</text>
					</view>
				</view>
				
				<view class="actions">
					<button class="btn primary" @click="handleUpload">
						{{ paymentQrcode ? '更换收款码' : '上传收款码' }}
					</button>
					<button class="btn secondary" v-if="paymentQrcode" @click="saveToAlbum">
						保存到相册
					</button>
				</view>
			</view>
			
			<view class="footer-tips">
				<text class="tip-item">• 请上传清晰的二维码，避免包含个人隐私信息</text>
				<text class="tip-item">• 收款码将在您申请提现时自动提交</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			paymentQrcode: ''
		}
	},
	onLoad() {
		this.loadData()
	},
	methods: {
		async loadData() {
			try {
				const userCenter = uniCloud.importObject('user-center')
				const res = await userCenter.getPaymentQrcode()
				if (res.code === 0 && res.data) {
					this.paymentQrcode = res.data.payment_qrcode || ''
				}
			} catch (e) {
				console.error('[payment-qrcode] 加载失败:', e)
			}
		},
		goBack() {
			uni.navigateBack()
		},
		handleUpload() {
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					const tempFilePath = res.tempFilePaths[0]
					this.compressAndUpload(tempFilePath)
				}
			})
		},
		compressAndUpload(path) {
			uni.showLoading({ title: '压缩中...' })
			// 先尝试压缩
			uni.compressImage({
				src: path,
				quality: 70,
				success: (res) => {
					this.performUpload(res.tempFilePath)
				},
				fail: (err) => {
					console.warn('压缩失败，直接尝试上传:', err)
					this.performUpload(path)
				}
			})
		},
		async performUpload(filePath) {
			uni.showLoading({ title: '上传中...' })
			try {
				const uploadRes = await uniCloud.uploadFile({
					filePath: filePath,
					cloudPath: `payment_qrcode/${Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`
				})
				
				const fileURL = uploadRes.fileID // 阿里云返回 fileID 有时候也是 URL
				this.paymentQrcode = fileURL
				
				uni.showLoading({ title: '正在同步...' })
				const userCenter = uniCloud.importObject('user-center')
				const saveRes = await userCenter.updatePaymentQrcode({ url: fileURL })
				
				if (saveRes.code === 0) {
					uni.showToast({ title: '更新成功', icon: 'success' })
				} else {
					throw new Error(saveRes.message || '保存失败')
				}
			} catch (e) {
				console.error('[payment-qrcode] 上传异常:', e)
				uni.showModal({
					title: '上传失败',
					content: e.message || '请检查域名配置或云函数部署',
					showCancel: false
				})
			} finally {
				uni.hideLoading()
			}
		},
		saveToAlbum() {
			if (!this.paymentQrcode) return
			uni.showLoading({ title: '准备下载...' })
			uni.downloadFile({
				url: this.paymentQrcode,
				success: (res) => {
					if (res.statusCode === 200) {
						uni.saveImageToPhotosAlbum({
							filePath: res.tempFilePath,
							success: () => uni.showToast({ title: '已保存到相册', icon: 'success' }),
							fail: (err) => {
								console.error('保存相册失败:', err)
								uni.showToast({ title: '保存失败', icon: 'none' })
							}
						})
					} else {
						uni.showToast({ title: '下载失败', icon: 'none' })
					}
				},
				fail: (err) => {
					console.error('下载文件失败:', err)
					uni.showToast({ title: '网络异常', icon: 'none' })
				},
				complete: () => {
					uni.hideLoading()
				}
			})
		}
	}
}
</script>

<style scoped>
.page {
	min-height: 100vh;
	background: #050505;
	display: flex;
	flex-direction: column;
}

.header {
	padding: calc(var(--status-bar-height) + 20rpx) 40rpx 20rpx;
	display: flex;
	align-items: center;
	background: rgba(18, 18, 18, 0.8);
	backdrop-filter: blur(20rpx);
	position: sticky;
	top: 0;
	z-index: 10;
}

.back-btn {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.back-icon {
	color: var(--brand-color);
	font-size: 40rpx;
}

.title {
	flex: 1;
	text-align: center;
	color: #fff;
	font-size: 32rpx;
	font-weight: 800;
	margin-right: 64rpx;
}

.container {
	padding: 40rpx;
}

.card {
	background: rgba(255, 255, 255, 0.05);
	border-radius: 40rpx;
	padding: 60rpx 40rpx;
	border: 1px solid rgba(255, 255, 255, 0.08);
	display: flex;
	flex-direction: column;
	align-items: center;
}

.card-title {
	font-size: 36rpx;
	color: #fff;
	font-weight: 800;
	margin-bottom: 16rpx;
}

.card-subtitle {
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.4);
	margin-bottom: 60rpx;
	text-align: center;
}

.qr-box {
	width: 480rpx;
	height: 480rpx;
	background: rgba(255, 255, 255, 0.02);
	border: 2rpx dashed rgba(255, 255, 255, 0.1);
	border-radius: 32rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	margin-bottom: 60rpx;
}

.qr-img {
	width: 100%;
	height: 100%;
}

.placeholder {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.plus {
	font-size: 80rpx;
	color: var(--brand-color);
	margin-bottom: 20rpx;
}

.tip {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.3);
}

.actions {
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 30rpx;
}

.btn {
	width: 100%;
	height: 100rpx;
	border-radius: 50rpx;
	font-size: 30rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn.primary {
	background: var(--brand-color);
	color: #000;
}

.btn.secondary {
	background: rgba(255, 255, 255, 0.05);
	color: #fff;
	border: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-tips {
	margin-top: 60rpx;
	padding: 0 40rpx;
}

.tip-item {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.3);
	margin-bottom: 20rpx;
	display: block;
	line-height: 1.6;
}
</style>
