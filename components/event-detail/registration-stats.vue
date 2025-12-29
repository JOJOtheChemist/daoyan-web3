<template>
	<view class="card" v-if="activity && activity.registration_stats">
		<view class="stats-header">
			<text class="stats-title">报名情况</text>
			<text class="stats-count">
				<text class="count-num">{{ activity.registration_stats.current }}</text> 
				/ {{ activity.registration_stats.total }}人
			</text>
		</view>

		<view class="stacked-bar">
			<view v-for="(item, index) in activity.registration_stats.ratios" 
				:key="index" 
				class="sb-seg" 
				:style="{ width: item.value + '%', backgroundColor: item.color }">
			</view>
		</view>

		<view class="legend-row">
			<view class="legend-item" v-for="(item, index) in activity.registration_stats.ratios" :key="index">
				<view class="dot" :style="{ background: item.color }"></view>
				<text>{{ item.label }}{{ item.value }}%</text>
			</view>
		</view>

		<view class="participants-row">
			<view class="avatar-group">
				<image v-for="i in 4" :key="i" 
					:src="'https://api.dicebear.com/7.x/avataaars/svg?seed=' + (activity._id + i)" 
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
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},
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
	background: rgba(255, 255, 255, 0.03);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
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
	color: #F1F1F1;
}

.stats-count {
	font-size: 24rpx;
	color: #94a3b8;
}

.count-num {
	font-size: 30rpx;
	color: #CCFF00;
	font-weight: 700;
}

.stacked-bar {
	display: flex;
	width: 100%;
	height: 16rpx;
	border-radius: 99rpx;
	overflow: hidden;
	margin-bottom: 20rpx;
	background: rgba(255, 255, 255, 0.05);
}

.sb-seg {
	height: 100%;
}

.sb-1 {
	width: 42%;
	background: #CCFF00;
}

.sb-2 {
	width: 28%;
	background: #3B82F6;
}

.sb-3 {
	width: 15%;
	background: #8B5CF6;
}

.sb-4 {
	width: 10%;
	background: #F43F5E;
}

.sb-5 {
	width: 5%;
	background: rgba(255, 255, 255, 0.2);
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
	color: #94a3b8;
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
	border-top: 1px dashed rgba(255, 255, 255, 0.05);
	justify-content: space-between;
}

.avatar-group {
	display: flex;
}

.participant-avatar {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	border: 3rpx solid #050505;
	margin-left: -16rpx;
	background: #222;
}

.participant-avatar:first-child {
	margin-left: 0;
}

.link-more {
	font-size: 24rpx;
	color: #CCFF00;
	font-weight: 600;
}
</style>
