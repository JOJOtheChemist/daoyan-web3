<template>
	<view class="activity-header" :style="{ paddingTop: statusBarHeight + 'px' }">
		<!-- Title Row -->
		<view class="header-title-row">
			<view class="main-title-row">
				<text class="page-title-main">精彩活动</text>
				<view class="pulse-dot"></view>
			</view>
			<text class="page-subtitle">发现精彩创投盛宴</text>
		</view>

		<!-- Filter Section (Tags) -->
		<view class="filter-container">
			<scroll-view class="filter-scroll" scroll-x="true" show-scrollbar="false">
				<view 
					v-for="(tag, index) in tags" 
					:key="index" 
					:class="['filter-tag', activeTag === index ? 'active' : '']"
					@click="$emit('update:activeTag', index)"
				>
					{{ tag }}
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightActivityHeader',
	props: {
		activeTag: {
			type: Number,
			default: 0
		},
		tags: {
			type: Array,
			default: () => []
		}
	},
	data() {
		const sys = uni.getSystemInfoSync();
		return {
			statusBarHeight: sys.statusBarHeight + 20
		}
	}
}
</script>

<style scoped>
.activity-header {
	position: sticky;
	top: 0;
	z-index: 100;
	background: rgba(5, 5, 5, 0.2);
	backdrop-filter: blur(20px);
	padding: 12px 0 20px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.header-title-row {
	display: flex;
	flex-direction: column;
	margin-bottom: 16px;
	padding: 0 20px 0 24px;
}

.main-title-row {
	display: flex;
	align-items: center;
	gap: 8px;
}

.pulse-dot {
	width: 8px;
	height: 8px;
	background-color: #ef4444;
	border-radius: 50%;
	box-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
	animation: pulse-glow 2s infinite;
}

@keyframes pulse-glow {
	0%, 100% { opacity: 1; transform: scale(1); }
	50% { opacity: 0.5; transform: scale(1.2); }
}

.page-title-main {
	font-size: 22px;
	font-weight: 900;
	color: #FFFFFF;
	letter-spacing: 1px;
}

.page-subtitle {
	font-size: 11px;
	color: #64748b;
	margin-top: 2px;
	font-weight: 500;
}

.filter-container {
	width: 100%;
}

.filter-scroll {
	white-space: nowrap;
	padding: 0 20px;
	box-sizing: border-box;
}

.filter-tag {
	display: inline-block;
	padding: 10rpx 36rpx;
	background: rgba(255, 255, 255, 0.05);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 999rpx;
	font-size: 28rpx;
	color: #9CA3AF;
	margin-right: 18rpx;
	transition: all 0.3s;
}

.filter-tag.active {
	background: #CCFF00;
	color: #050505;
	border-color: #CCFF00;
	font-weight: 700;
	box-shadow: 0 0 10px rgba(204, 255, 0, 0.3);
}

.filter-tag:last-child {
	margin-right: 40rpx;
}
</style>
