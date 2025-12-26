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
	background: linear-gradient(180deg, #FFFFFF 0%, #F8F5FF 100%);
	border: 1px solid rgba(108, 93, 211, 0.1);
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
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
	color: #1F2937;
}

.benefits-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 16rpx;
	margin-bottom: 24rpx;
}

.benefit-box {
	background: rgba(255, 255, 255, 0.8);
	border: 1px solid #F3F4F6;
	border-radius: 24rpx;
	padding: 20rpx 8rpx;
	text-align: center;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.benefit-box.highlight {
	background: #FFFFFF;
	border-color: #E9D5FF;
	box-shadow: 0 8rpx 24rpx rgba(108, 93, 211, 0.08);
	position: relative;
	overflow: hidden;
}

.benefit-box.highlight::before {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 6rpx;
	background: #6C5DD3;
}

.b-tag {
	font-size: 18rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	margin-bottom: 8rpx;
	background: #F3F4F6;
	color: #6B7280;
	font-weight: 600;
}

.tag-hot {
	background: #C4F82B;
	color: #1F2937;
}

.b-val {
	font-size: 32rpx;
	font-weight: 900;
	color: #1F2937;
	line-height: 1.1;
	margin-bottom: 4rpx;
}

.b-desc {
	font-size: 18rpx;
	color: #6B7280;
	transform: scale(0.92);
	white-space: nowrap;
}

.poster-btn {
	width: 100%;
	background: #111827;
	color: #C4F82B;
	border: none;
	padding: 16rpx 0;
	border-radius: 20rpx;
	font-size: 26rpx;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 12rpx;
	position: relative;
	overflow: hidden;
}

.poster-btn::after {
	border: none;
}

.btn-icon {
	font-size: 28rpx;
}
</style>
