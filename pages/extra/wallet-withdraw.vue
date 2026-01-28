<template>
	<view class="page">
		<view class="header">
			<view class="back-btn" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="title">申请提现</text>
		</view>

		<view class="container">
			<view class="withdraw-card">
				<view class="balance-info">
					<text class="label">可提现余额</text>
					<view class="amount-row">
						<text class="currency">￥</text>
						<text class="amount-val">{{ balance }}</text>
					</view>
				</view>

				<view class="input-section">
					<text class="section-label">提现金额</text>
					<view class="amount-input-box">
						<text class="prefix">￥</text>
						<input 
							type="digit" 
							class="amount-input" 
							v-model="withdrawAmount" 
							placeholder="请输入提现金额"
							:focus="true"
						/>
						<text class="all-btn" @click="withdrawAll">全部</text>
					</view>
					<text class="tip">提现金额将进入人工审核，请务必上传正确收款码</text>
				</view>

				<view class="qrcode-section">
					<text class="section-label">收款二维码</text>
					<view class="qrcode-upload" @click="handleUpload">
						<image v-if="paymentQrcode" :src="paymentQrcode" mode="aspectFill" class="qrcode-image" />
						<view v-else class="upload-placeholder">
							<text class="plus-icon">+</text>
							<text class="upload-text">点击上传微信/支付宝收款码</text>
						</view>
					</view>
					<text class="tip">请确保收款码清晰有效，方便管理员转账</text>
				</view>

				<button 
					class="submit-btn" 
					:class="{ disabled: submitting }"
					:loading="submitting"
					@click="handleSubmit"
				>
					提交申请
				</button>
			</view>

			<view class="footer-tips">
				<text class="tip-item">• 提现申请将在 1-3 个工作日内处理完成</text>
				<text class="tip-item">• 审核通过后，管理员将通过收款码进行转账</text>
				<text class="tip-item">• 如有疑问，请联系平台客服</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			balance: 0,
			withdrawAmount: '',
			paymentQrcode: '',
			submitting: false
		}
	},
	computed: {
		isValid() {
			const amount = parseFloat(this.withdrawAmount)
			return amount > 0 && amount <= this.balance && this.paymentQrcode
		}
	},
	onLoad() {
		this.loadData()
	},
	methods: {
		async loadData() {
			try {
				const userCenter = uniCloud.importObject('user-center')
				const res = await userCenter.getMyProfile()
				if (res.code === 0) {
					this.balance = res.data.balance || 0
					this.paymentQrcode = res.data.payment_qrcode || ''
				}
			} catch (e) {
				console.error('[wallet-withdraw] 加载数据失败:', e)
			}
		},
		goBack() {
			uni.navigateBack()
		},
		withdrawAll() {
			this.withdrawAmount = this.balance.toString()
		},
		handleUpload() {
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					const tempFilePath = res.tempFilePaths[0]
					console.log('[wallet-withdraw] 已选择图片:', tempFilePath)
					this.compressAndUpload(tempFilePath)
				},
				fail: (err) => {
					console.log('[wallet-withdraw] 选择图片失败/取消:', err)
				}
			})
		},
		compressAndUpload(path) {
			uni.showLoading({ title: '压缩中...' })
			console.log('[wallet-withdraw] 开始压缩图片...', path)
			
			uni.compressImage({
				src: path,
				quality: 70,
				success: (res) => {
					console.log('[wallet-withdraw] 压缩成功:', res.tempFilePath)
					this.performUpload(res.tempFilePath)
				},
				fail: (err) => {
					console.warn('[wallet-withdraw] 压缩失败，原图上传:', err)
					this.performUpload(path)
				}
			})
		},
		async performUpload(filePath) {
			uni.showLoading({ title: '上传中...' })
			console.log('[wallet-withdraw] 开始上传文件:', filePath)
			
			try {
				const uploadRes = await uniCloud.uploadFile({
					filePath: filePath,
					cloudPath: `payment_qrcode/${Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`
				})
				console.log('[wallet-withdraw] 上传成功:', uploadRes)
				this.paymentQrcode = uploadRes.fileID || uploadRes.url
				
				uni.showLoading({ title: '正在同步资料...' })
				const userCenter = uniCloud.importObject('user-center')
				const saveRes = await userCenter.updatePaymentQrcode({ url: this.paymentQrcode })
				console.log('[wallet-withdraw] 资料同步结果:', saveRes)
				
				if (saveRes.code === 0) {
					uni.showToast({ title: '收款码已保存', icon: 'success' })
				} else {
					throw new Error(saveRes.message || '保存失败')
				}
			} catch (e) {
				console.error('[wallet-withdraw] 上传/同步异常:', e)
				if (e.errMsg && e.errMsg.includes('domainlist')) {
					uni.showModal({
						title: '部署域名异常',
						content: '域名未在微信后台配置，且未勾选“不校验域名”。',
						showCancel: false
					})
				} else {
					uni.showModal({
						title: '操作异常',
						content: e.message || '网络连接失败，请重试',
						showCancel: false
					})
				}
			} finally {
				uni.hideLoading()
			}
		},
		async handleSubmit() {
			if (this.submitting) return

			const amount = parseFloat(this.withdrawAmount)
			console.log('[wallet-withdraw] 准备提交申请:', { amount, qrcode: this.paymentQrcode, balance: this.balance })

			// 手动校验并给出提示
			if (isNaN(amount) || amount <= 0) {
				uni.showToast({ title: '请输入正确的提现金额', icon: 'none' })
				return
			}
			if (amount > this.balance) {
				uni.showToast({ title: '余额不足', icon: 'none' })
				return
			}
			if (!this.paymentQrcode) {
				uni.showToast({ title: '请先上传收款二维码', icon: 'none' })
				return
			}

			const amountValue = amount
			this.submitting = true
			uni.showLoading({ title: '提交申请中...' })
			
			try {
				const withdrawService = uniCloud.importObject('withdraw')
				const res = await withdrawService.applyWithdraw({
					amount: amountValue,
					payment_qrcode: this.paymentQrcode
				})
				console.log('[wallet-withdraw] 提交申请结果:', res)

				if (res.code === 0) {
					uni.showToast({ title: '申请已提交', icon: 'success' })
					setTimeout(() => {
						uni.navigateBack()
					}, 1500)
				} else {
					uni.showModal({
						title: '提交失败',
						content: res.message || '未知错误',
						showCancel: false
					})
				}
			} catch (e) {
				console.error('[wallet-withdraw] 提交申请请求异常:', e)
				uni.showModal({
					title: '请求失败',
					content: '云函数异常，请检查 withdraw 云函数是否已上传并部署：' + (e.message || ''),
					showCancel: false
				})
			} finally {
				this.submitting = false
				uni.hideLoading()
			}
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

.withdraw-card {
	background: rgba(255, 255, 255, 0.05);
	border-radius: 40rpx;
	padding: 40rpx;
	border: 1px solid rgba(255, 255, 255, 0.08);
}

.balance-info {
	margin-bottom: 60rpx;
}

.label {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.4);
	margin-bottom: 20rpx;
	display: block;
}

.amount-row {
	display: flex;
	align-items: baseline;
}

.currency {
	font-size: 32rpx;
	color: var(--brand-color);
	font-weight: 700;
	margin-right: 8rpx;
}

.amount-val {
	font-size: 64rpx;
	color: #fff;
	font-weight: 800;
}

.input-section {
	margin-bottom: 60rpx;
}

.section-label {
	font-size: 28rpx;
	color: #fff;
	font-weight: 700;
	margin-bottom: 30rpx;
	display: block;
}

.amount-input-box {
	display: flex;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	margin-bottom: 20rpx;
}

.prefix {
	font-size: 40rpx;
	color: #fff;
	font-weight: 700;
	margin-right: 20rpx;
}

.amount-input {
	flex: 1;
	font-size: 48rpx;
	color: var(--brand-color);
	font-weight: 700;
	height: 80rpx;
}

.all-btn {
	color: var(--brand-color);
	font-size: 26rpx;
	padding: 10rpx 20rpx;
}

.tip {
	font-size: 22rpx;
	color: rgba(255, 255, 255, 0.3);
	margin-top: 10rpx;
}

.qrcode-section {
	margin-bottom: 80rpx;
}

.qrcode-upload {
	width: 100%;
	aspect-ratio: 1;
	background: rgba(255, 255, 255, 0.03);
	border: 2rpx dashed rgba(255, 255, 255, 0.1);
	border-radius: 32rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	margin-bottom: 20rpx;
}

.qrcode-image {
	width: 100%;
	height: 100%;
}

.upload-placeholder {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.plus-icon {
	font-size: 64rpx;
	color: rgba(255, 255, 255, 0.2);
	margin-bottom: 16rpx;
}

.upload-text {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.4);
}

.submit-btn {
	width: 100%;
	height: 100rpx;
	background: var(--brand-color);
	color: #000;
	border-radius: 50rpx;
	font-size: 32rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
    border: none;
}

.submit-btn.disabled {
	background: rgba(255, 255, 255, 0.1);
	color: rgba(255, 255, 255, 0.3);
}

.footer-tips {
	margin-top: 60rpx;
	padding: 0 40rpx;
}

.tip-item {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.3);
	margin-bottom: 16rpx;
	display: block;
}
</style>
