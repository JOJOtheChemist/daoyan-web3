<template>
	<view class="bottom-dock">
		<view class="dock-info">
			<text class="dock-price">免费 / ¥199起</text>
			<text class="dock-desc">即将截止报名</text>
		</view>
		<button class="btn-main" @tap="onRegister">
			立即报名
			<text class="btn-arrow">→</text>
		</button>
	</view>
</template>

<script>
export default {
	name: 'BottomDock',
	methods: {
		onRegister() {
			this.$emit('register');
		}
	}
}
</script>

<style scoped>
.bottom-dock {
	position: fixed;
	bottom: 48rpx;
	left: 32rpx;
	right: 32rpx;
	background: rgba(255, 255, 255, 0.85);
	backdrop-filter: blur(40rpx);
	padding: 16rpx 16rpx 16rpx 40rpx;
	border-radius: 198rpx;
	box-shadow: 0 20rpx 80rpx rgba(0, 0, 0, 0.12);
	display: flex;
	justify-content: space-between;
	align-items: center;
	z-index: 100;
	border: 1px solid rgba(255, 255, 255, 0.6);
	animation: slideUp 0.6s 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	opacity: 0;
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(60rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.dock-info {
	display: flex;
	flex-direction: column;
}

.dock-price {
	color: #6C5DD3;
	font-weight: 800;
	font-size: 32rpx;
}

.dock-desc {
	color: #6B7280;
	font-size: 20rpx;
}

.btn-main {
	background: #1F2937;
	color: #C4F82B;
	border: none;
	padding: 6rpx 56rpx;
	border-radius: 198rpx;
	font-size: 28rpx;
	font-weight: 700;
	box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.2);
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-right: 8rpx;
}

.btn-main::after {
	border: none;
}

.btn-arrow {
	font-size: 32rpx;
	font-weight: 900;
}
</style>
