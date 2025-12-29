<template>
	<view class="promo-card">
		<view class="promo-title-row">
			<text class="promo-title">会员推广权益</text>
		</view>

		<view class="benefits-grid">
			<view class="benefit-box highlight">
				<text class="b-tag tag-hot">共建成员</text>
				<text class="b-val">90%</text>
				<text class="b-desc">返佣即时到账</text>
			</view>
			<view class="benefit-box">
				<text class="b-tag">推荐购票</text>
				<text class="b-val">7 折</text>
				<text class="b-desc">会员专属福利</text>
			</view>
			<view class="benefit-box">
				<text class="b-tag">转发有礼</text>
				<text class="b-val">积分</text>
				<text class="b-desc">免费兑换门票</text>
			</view>
		</view>

		<button class="poster-btn" @tap="generatePoster">
			<text class="btn-icon">📸</text>
			生成专属邀请海报
		</button>
	</view>
</template>

<script>
export default {
	name: 'PromoCard',
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},
	methods: {
		generatePoster() {
			uni.showToast({
				title: '生成海报功能',
				icon: 'none'
			});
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
	margin-bottom: 24rpx;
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
	background: #CCFF00;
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
	background: #CCFF00;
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

.poster-btn {
	width: 100%;
	background: #CCFF00;
	color: #050505;
	border: none;
	padding: 24rpx 0;
	border-radius: 99rpx;
	font-size: 28rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 12rpx;
	position: relative;
	overflow: hidden;
	transition: all 0.2s ease;
}

.poster-btn:active {
	opacity: 0.8;
	transform: scale(0.98);
}

.poster-btn::after {
	border: none;
}

.btn-icon {
	font-size: 28rpx;
}
</style>
