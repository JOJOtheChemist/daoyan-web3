<template>
	<view class="promo-card" v-if="activity">
		<view class="promo-title-row">
			<text class="promo-title">会员推广权益</text>
		</view>

		<view class="benefits-grid">
			<view class="benefit-box" 
				v-for="(benefit, index) in displayBenefits" 
				:key="index"
				:class="{ highlight: benefit.highlight }">
				<text class="b-tag" :class="{ 'tag-hot': benefit.highlight }">{{ benefit.tag }}</text>
				<text class="b-val">{{ benefit.value }}</text>
				<text class="b-desc">{{ benefit.description }}</text>
			</view>
		</view>

		<view class="action-row">
			<button class="action-btn secondary" @tap="generatePoster">
				专属邀请海报
			</button>
			<button class="action-btn primary" open-type="share">
				转发链接
			</button>
		</view>




		<!-- Canvas for Poster Generation (Hidden container) -->
		<view style="position: fixed; top: -9999px; left: 0; width: 0; height: 0; overflow: hidden;">
			<canvas canvas-id="posterCanvas" style="width: 600px; height: 2000px;"></canvas>
		</view>
	</view>
</template>

<script>
import usePosterGenerator from '@/composables/usePosterGenerator.js'

export default {
	name: 'PromoCard',
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},

	computed: {
		displayBenefits() {
			const defaults = [
				{ tag: '新人注册', value: '+1000', description: '积分', highlight: true },
				{ tag: '新人浏览', value: '+1', description: '积分', highlight: false },
				{ tag: '推荐购票', value: '90%', description: '共建成员收益(税后)', highlight: false }
			];
			if (!this.activity || !this.activity.promo_benefits || this.activity.promo_benefits.length === 0) {
				return defaults;
			}
			return this.activity.promo_benefits;
		}
	},
	methods: {
		async generatePoster() {
			let userId = uni.getStorageSync('user_id') || uni.getStorageSync('uni_id_token_payload')?.uid
			
			// Fallback: Check 'userInfo' cache
			if (!userId) {
				const userInfo = uni.getStorageSync('userInfo')
				if (userInfo && userInfo._id) {
					userId = userInfo._id
				}
			}

			if (!userId) {
				uni.showModal({
					title: '提示',
					content: '生成邀请海报需要先登录',
					confirmText: '去登录',
					success: (res) => {
						if (res.confirm) {
							uni.navigateTo({
								url: '/pages/login-entry/index'
							})
						}
					}
				})
				return
			}
			
			// Ensure we have userInfo object if possible
			let userInfo = uni.getStorageSync('userInfo')
			
			const { generateActivityPoster } = usePosterGenerator()
			const res = await generateActivityPoster(this.activity, userId, this, userInfo)
			
			if (res.success && res.tempFilePath) {
				this.$emit('show-poster', res.tempFilePath)
			}
		}
	}
}
</script>

<style scoped>
.promo-card {
	background: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(204, 255, 0, 0.1);
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	animation: slideUp 0.6s 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	opacity: 0;
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(40rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.promo-title-row {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 24rpx;
}

.promo-title {
	font-size: 28rpx;
	font-weight: 800;
	color: #F1F1F1;
}

.benefits-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 16rpx;
	margin-bottom: 32rpx;
}

.benefit-box {
	background: rgba(255, 255, 255, 0.02);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 24rpx;
	padding: 24rpx 8rpx;
	text-align: center;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.benefit-box.highlight {
	background: rgba(204, 255, 0, 0.03);
	border-color: rgba(204, 255, 0, 0.2);
	position: relative;
	overflow: hidden;
}

.benefit-box.highlight::before {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 4rpx;
	background: #F9C830;
}

.b-tag {
	font-size: 18rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	margin-bottom: 8rpx;
	background: rgba(255, 255, 255, 0.05);
	color: #94a3b8;
	font-weight: 600;
}

.tag-hot {
	background: #F9C830;
	color: #050505;
}

.b-val {
	font-size: 32rpx;
	font-weight: 900;
	color: #F1F1F1;
	line-height: 1.1;
	margin-bottom: 4rpx;
}

.b-desc {
	font-size: 18rpx;
	color: #64748b;
	transform: scale(0.92);
	white-space: nowrap;
}

.action-row {
	display: flex;
	gap: 20rpx;
}

.action-btn {
	flex: 1;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 99rpx;
	font-size: 28rpx;
	font-weight: 800;
	padding: 0;
	margin: 0;
	line-height: 1;
}

.action-btn::after {
	border: none;
}

.action-btn.secondary {
	background: #050505;
	color: #F9C830;
	border: 2rpx solid #F9C830;
}

.action-btn.primary {
	background: #F9C830;
	color: #050505;
}

.action-btn:active {
	opacity: 0.8;
	transform: scale(0.98);
}
</style>
	background: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(204, 255, 0, 0.1);
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	animation: slideUp 0.6s 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	opacity: 0;
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(40rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.promo-title-row {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 24rpx;
}

.promo-title {
	font-size: 28rpx;
	font-weight: 800;
	color: #F1F1F1;
}

.benefits-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 16rpx;
	margin-bottom: 32rpx;
}

.benefit-box {
	background: rgba(255, 255, 255, 0.02);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 24rpx;
	padding: 24rpx 8rpx;
	text-align: center;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.benefit-box.highlight {
	background: rgba(204, 255, 0, 0.03);
	border-color: rgba(204, 255, 0, 0.2);
	position: relative;
	overflow: hidden;
}

.benefit-box.highlight::before {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 4rpx;
	background: #F9C830;
}

.b-tag {
	font-size: 18rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	margin-bottom: 8rpx;
	background: rgba(255, 255, 255, 0.05);
	color: #94a3b8;
	font-weight: 600;
}

.tag-hot {
	background: #F9C830;
	color: #050505;
}

.b-val {
	font-size: 32rpx;
	font-weight: 900;
	color: #F1F1F1;
	line-height: 1.1;
	margin-bottom: 4rpx;
}

.b-desc {
	font-size: 18rpx;
	color: #64748b;
	transform: scale(0.92);
	white-space: nowrap;
}

.action-row {
	display: flex;
	gap: 20rpx;
}

.action-btn {
	flex: 1;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 99rpx;
	font-size: 28rpx;
	font-weight: 800;
	padding: 0;
	margin: 0;
	line-height: 1;
}

.action-btn::after {
	border: none;
}

.action-btn.secondary {
	background: #050505;
	color: #F9C830;
	border: 2rpx solid #F9C830;
}

.action-btn.primary {
	background: #F9C830;
	color: #050505;
}

.action-btn:active {
	opacity: 0.8;
	transform: scale(0.98);
}

.btn-icon {
	font-size: 28rpx;
}
.empty-placeholder {
	padding: 40rpx 0;
	text-align: center;
	color: rgba(255, 255, 255, 0.3);
	font-size: 24rpx;
	border: 1px dashed rgba(255, 255, 255, 0.1);
	border-radius: 20rpx;
	margin-bottom: 24rpx;
}
</style>
