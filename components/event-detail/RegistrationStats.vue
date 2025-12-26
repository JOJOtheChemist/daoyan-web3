<template>
	<view class="card">
		<view class="stats-header">
			<text class="stats-title">报名情况</text>
			<text class="stats-count"><text class="count-num">186</text> / 200人</text>
		</view>

		<view class="stacked-bar">
			<view class="sb-seg sb-1"></view>
			<view class="sb-seg sb-2"></view>
			<view class="sb-seg sb-3"></view>
			<view class="sb-seg sb-4"></view>
			<view class="sb-seg sb-5"></view>
		</view>

		<view class="legend-row">
			<view class="legend-item">
				<view class="dot" style="background:#6C5DD3"></view>
				<text>品牌主理42%</text>
			</view>
			<view class="legend-item">
				<view class="dot" style="background:#C4F82B"></view>
				<text>投资人28%</text>
			</view>
			<view class="legend-item">
				<view class="dot" style="background:#3B82F6"></view>
				<text>产品15%</text>
			</view>
			<view class="legend-item">
				<view class="dot" style="background:#F59E0B"></view>
				<text>市场10%</text>
			</view>
			<view class="legend-item">
				<view class="dot" style="background:#E5E7EB"></view>
				<text>其他5%</text>
			</view>
		</view>

		<view class="participants-row">
			<view class="avatar-group">
				<image v-for="i in 4" :key="i" 
					:src="'https://api.dicebear.com/7.x/avataaars/svg?seed=' + i" 
					class="participant-avatar" 
					mode="aspectFill" />
			</view>
			<text class="link-more" @tap="viewParticipants">查看参与者 →</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'RegistrationStats',
	methods: {
		viewParticipants() {
			uni.showToast({
				title: '查看参与者列表',
				icon: 'none'
			});
		}
	}
}
</script>

<style scoped>
.card {
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
	animation: slideUp 0.6s 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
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

.stats-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
	margin-bottom: 24rpx;
}

.stats-title {
	font-size: 28rpx;
	font-weight: 800;
	color: #1F2937;
}

.stats-count {
	font-size: 24rpx;
	color: #6B7280;
}

.count-num {
	font-size: 30rpx;
	color: #6C5DD3;
	font-weight: 700;
}

.stacked-bar {
	display: flex;
	width: 100%;
	height: 20rpx;
	border-radius: 10rpx;
	overflow: hidden;
	margin-bottom: 20rpx;
}

.sb-seg {
	height: 100%;
}

.sb-1 {
	width: 42%;
	background: #6C5DD3;
}

.sb-2 {
	width: 28%;
	background: #C4F82B;
}

.sb-3 {
	width: 15%;
	background: #3B82F6;
}

.sb-4 {
	width: 10%;
	background: #F59E0B;
}

.sb-5 {
	width: 5%;
	background: #E5E7EB;
}

.legend-row {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx 24rpx;
}

.legend-item {
	display: flex;
	align-items: center;
	gap: 8rpx;
	font-size: 20rpx;
	color: #4B5563;
	font-weight: 500;
}

.dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
}

.participants-row {
	display: flex;
	align-items: center;
	margin-top: 32rpx;
	padding-top: 32rpx;
	border-top: 1px dashed #E5E7EB;
	justify-content: space-between;
}

.avatar-group {
	display: flex;
}

.participant-avatar {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	border: 2px solid #fff;
	margin-left: -16rpx;
	background: #ddd;
}

.participant-avatar:first-child {
	margin-left: 0;
}

.link-more {
	font-size: 24rpx;
	color: #6C5DD3;
	font-weight: 600;
}
</style>
