<template>
	<view class="hero-section">
		<view class="orb orb-1"></view>
		<view class="orb orb-2"></view>
		<view class="nav-bar">
			<view class="icon-btn" @tap="goBack">
				<text class="icon">←</text>
			</view>
			<view class="icon-btn" @tap="onShare">
				<text class="icon">⋯</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'EventHero',
	methods: {
		goBack() {
			uni.navigateBack();
		},
		onShare() {
			uni.showToast({
				title: '分享功能',
				icon: 'none'
			});
		}
	}
}
</script>

<style scoped>
.hero-section {
	height: 520rpx;
	background: linear-gradient(135deg, #E0C3FC 0%, #8EC5FC 100%);
	position: relative;
	overflow: hidden;
	border-radius: 0 0 60rpx 60rpx;
}

.orb {
	position: absolute;
	border-radius: 50%;
	filter: blur(90rpx);
	opacity: 0.7;
	animation: float 6s infinite ease-in-out;
}

.orb-1 {
	width: 280rpx;
	height: 280rpx;
	background: #C4F82B;
	top: -40rpx;
	right: -60rpx;
}

.orb-2 {
	width: 360rpx;
	height: 360rpx;
	background: #6C5DD3;
	bottom: -80rpx;
	left: -80rpx;
	animation-delay: 1.5s;
}

@keyframes float {
	0%, 100% { transform: translate(0, 0); }
	50% { transform: translate(20rpx, -40rpx); }
}

.nav-bar {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	padding: 32rpx 40rpx;
	display: flex;
	justify-content: space-between;
	z-index: 10;
}

.icon-btn {
	background: rgba(255, 255, 255, 0.25);
	backdrop-filter: blur(16rpx);
	border-radius: 50%;
	width: 72rpx;
	height: 72rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	border: 1px solid rgba(255, 255, 255, 0.4);
}

.icon {
	color: white;
	font-size: 40rpx;
	font-weight: 700;
}
</style>
