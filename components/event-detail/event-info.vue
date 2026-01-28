<template>
	<view class="card" v-if="activity">
		<view class="tag-row" v-if="activity.tags && activity.tags.length > 0">
			<text v-for="(tag, index) in activity.tags" :key="index" 
				class="tag" :class="index === 0 ? 'tag-primary' : 'tag-outline'">
				{{ tag }}
			</text>
		</view>
		
		<text class="title">{{ activity.title || '活动详情' }}</text>
		
		<view class="info-grid">
			<view class="info-box">
				<text class="info-label">活动时间</text>
				<text class="info-val" v-if="activity.start_date">
					{{ formatDate(activity.start_date) }} <text class="info-time">{{ formatTime(activity.start_date, activity.end_date) }}</text>
				</text>
				<text class="info-val" v-else>时间待定</text>
			</view>
			<view class="info-box" v-if="activity.location">
				<text class="info-label">活动地点</text>
				<text class="info-val">{{ activity.location.address || activity.location.name || '地点待定' }}</text>
			</view>
		</view>

		<view class="stamp-overlay" v-if="activity.status === 3">
			<text class="stamp-text">已结束</text>
		</view>
	</view>
	<view class="card loading-card" v-else>
		<text>正在获取活动信息...</text>
	</view>
</template>

<script>
export default {
	name: 'EventInfo',
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},
	methods: {
		formatDate(timestamp) {
			if (!timestamp) return ''
			const date = new Date(timestamp)
			const mm = (date.getMonth() + 1).toString().padStart(2, '0')
			const dd = date.getDate().toString().padStart(2, '0')
			return `${mm}-${dd}`
		},
		formatTime(start, end) {
			if (!start) return ''
			const startDate = new Date(start)
			const startH = startDate.getHours().toString().padStart(2, '0')
			const startM = startDate.getMinutes().toString().padStart(2, '0')
			
			if (end) {
				const endDate = new Date(end)
				const endH = endDate.getHours().toString().padStart(2, '0')
				const endM = endDate.getMinutes().toString().padStart(2, '0')
				return `${startH}:${startM}-${endH}:${endM}`
			}
			return `${startH}:${startM}`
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
	animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	position: relative;
	overflow: hidden;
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

.tag-row {
	display: flex;
	gap: 16rpx;
	margin-bottom: 24rpx;
	flex-wrap: wrap;
}

.tag {
	font-size: 22rpx;
	font-weight: 700;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
}

.tag-primary {
	background: #F9C830;
	color: #050505;
}

.tag-accent {
	background: rgba(204, 255, 0, 0.15);
	color: #F9C830;
	border: 1px solid rgba(204, 255, 0, 0.3);
}

.tag-outline {
	border: 1px solid rgba(255, 255, 255, 0.1);
	color: #94a3b8;
}

.title {
	font-size: 44rpx;
	line-height: 1.3;
	margin-bottom: 32rpx;
	color: #F1F1F1;
	font-weight: 900;
	letter-spacing: -1rpx;
	display: block;
}

.info-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 20rpx;
}

.info-box {
	background: rgba(255, 255, 255, 0.02);
	border: 1px solid rgba(255, 255, 255, 0.03);
	border-radius: 36rpx;
	padding: 28rpx;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.info-label {
	font-size: 22rpx;
	color: #64748b;
	margin-bottom: 8rpx;
}

.info-val {
	font-size: 26rpx;
	font-weight: 700;
	color: #F1F1F1;
}

.info-time {
	font-weight: 400;
	color: #94a3b8;
	font-size: 24rpx;
}

/* 已结束印章样式 */
.stamp-overlay {
	position: absolute;
	top: 40rpx;
	right: 40rpx;
	width: 140rpx;
	height: 140rpx;
	border: 4rpx solid rgba(204, 255, 0, 0.4);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transform: rotate(-15deg);
	pointer-events: none;
	background: rgba(5, 5, 5, 0.6);
	backdrop-filter: blur(4px);
	z-index: 10;
	animation: stampAppear 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.stamp-overlay::after {
	content: '';
	position: absolute;
	top: 6rpx;
	left: 6rpx;
	right: 6rpx;
	bottom: 6rpx;
	border: 1rpx solid rgba(204, 255, 0, 0.2);
	border-radius: 50%;
}

.stamp-text {
	color: rgba(204, 255, 0, 0.8);
	font-weight: 900;
	font-size: 24rpx;
	letter-spacing: 2rpx;
}

@keyframes stampAppear {
	from {
		opacity: 0;
		transform: rotate(-15deg) scale(1.5);
	}
	to {
		opacity: 1;
		transform: rotate(-15deg) scale(1);
	}
}
</style>
