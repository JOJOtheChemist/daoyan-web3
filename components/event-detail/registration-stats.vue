<template>
	<view class="card" v-if="activity">
		<view class="stats-header">
			<text class="stats-title">报名情况</text>
			<text class="stats-count">
				<text class="count-num">{{ currentStats.current }}</text> 
				/ {{ currentStats.total }}人
			</text>
		</view>

		<view class="stats-bars">
			<view v-for="(item, index) in currentStats.ratios" :key="index" class="stat-row">
				<view class="stat-info">
					<text class="stat-label">{{ item.label }}</text>
					<text class="stat-value">{{ item.value }}%</text>
				</view>
				<view class="progress-bg">
					<view class="progress-fill" :style="{ width: item.value + '%', backgroundColor: item.color }"></view>
				</view>
			</view>
			<!-- Visual placeholder if all are 0 -->
			<view v-if="totalRatio === 0" class="empty-state">
				<view class="progress-bg"><view class="progress-fill" style="width: 10%; background: rgba(255,255,255,0.1)"></view></view>
			</view>
		</view>

		<view class="participants-row">
			<view class="avatar-group">
				<!-- Show real participants if any -->
				<template v-if="currentStats.participants && currentStats.participants.length > 0">
					<image v-for="(p, i) in currentStats.participants" :key="i" 
						:src="p.avatar" 
						class="participant-avatar" 
						mode="aspectFill"
						@tap="goUserDetail(p)" />
				</template>
				<template v-else>
					<view class="participant-avatar empty-avatar" v-for="i in 3" :key="'e'+i">
						<text class="e-text">?</text>
					</view>
				</template>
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
	computed: {
		currentStats() {
			const defaults = {
				current: 0,
				total: 100,
				ratios: [
					{ label: '投资人', value: 0, color: '#CCFF00' },
					{ label: '创业者', value: 0, color: '#3A41C6' },
					{ label: '行业专家', value: 0, color: '#6C5DD3' },
					{ label: '设计师', value: 0, color: '#4ADE80' },
					{ label: '运营者', value: 0, color: '#FF6B6B' },
					{ label: '开发者', value: 0, color: '#2D9CDB' },
					{ label: '自媒体', value: 0, color: '#F2994A' }
				]
			};
			if (!this.activity || !this.activity.registration_stats) return defaults;
			
			const stats = this.activity.registration_stats;
			return {
				current: stats.current || 0,
				total: stats.total || 0,
				ratios: (stats.ratios && stats.ratios.length > 0) ? stats.ratios : defaults.ratios,
				participants: stats.recent_participants || []
			};
		},
		totalRatio() {
			return this.currentStats.ratios.reduce((sum, item) => sum + item.value, 0);
		}
	},
	methods: {
		viewParticipants() {
			if (!this.activity) return;
			uni.navigateTo({
				url: `/pages/participants/index?id=${this.activity._id}`
			});
		},
		goUserDetail(p) {
			if (!p || !p._id) return;
			uni.navigateTo({
				url: `/pages/user-profile/user-profile?id=${p._id}`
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

.stats-bars {
	display: grid;
	grid-template-columns: repeat(4, 1fr); /* Four columns */
	column-gap: 16rpx;
	row-gap: 16rpx;
	margin-bottom: 32rpx;
}

.stat-row {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.stat-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.stat-label {
	font-size: 20rpx;
	color: #94a3b8;
	font-weight: 600;
}

.stat-value {
	font-size: 20rpx;
	color: #F1F1F1;
	font-weight: 700;
}

.progress-bg {
	width: 100%;
	height: 8rpx;
	background: rgba(255, 255, 255, 0.05);
	border-radius: 4rpx;
	overflow: hidden;
}

.progress-fill {
	height: 100%;
	border-radius: 4rpx;
	transition: width 0.6s ease;
}

.empty-state {
	opacity: 0.3;
}

.participants-row {
	display: flex;
	align-items: center;
	margin-top: 32rpx;
	padding-top: 32rpx;
	border-top: 1px solid rgba(255, 255, 255, 0.05);
	justify-content: space-between;
}

.avatar-group {
	display: flex;
	padding-left: 16rpx;
}

.participant-avatar {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	border: 3rpx solid #050505;
	margin-left: -16rpx;
	background: #222;
}

.avatar-group .participant-avatar:first-child {
	margin-left: 0;
}

.empty-avatar {
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(255, 255, 255, 0.05);
}

.e-text {
	color: rgba(255, 255, 255, 0.2);
	font-size: 20rpx;
	font-weight: 700;
}

.link-more {
	font-size: 24rpx;
	color: #CCFF00;
	font-weight: 600;
}
</style>
