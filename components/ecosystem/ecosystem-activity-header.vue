<template>
	<view class="activity-header" :style="{ paddingTop: statusBarHeight + 'px' }">
		<!-- Title Row -->
		<view class="header-title-row">
			<view class="main-title-row">
				<text class="page-title-main">精彩活动</text>
				<view class="pulse-dot"></view>
			</view>
			<text class="page-subtitle">发现精彩Web3盛宴</text>
		</view>

		<!-- Tabs Section (like Planet) -->
		<view class="tabs-container">
			<view 
				v-for="(tag, index) in tags" 
				:key="index"
				class="tab-item"
				:class="{ active: activeTag === index }"
				@click="$emit('update:activeTag', index)"
			>
				<text class="tab-text">{{ tag }}</text>
				<view class="active-indicator" v-if="activeTag === index"></view>
			</view>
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
		const windowInfo = uni.getWindowInfo();
		return {
			statusBarHeight: (windowInfo.statusBarHeight || 0) + 20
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
	padding: 12px 20px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.header-title-row {
	display: flex;
	flex-direction: column;
	margin-bottom: 16px;
	padding-left: 4px;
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

/* Tabs like Planet */
.tabs-container {
	display: flex;
	gap: 24px;
	align-items: center;
}

.tab-item {
	position: relative;
	padding: 4px 0;
	transition: all 0.3s ease;
}

.tab-text {
	font-size: 17px;
	color: #94a3b8;
	font-weight: 600;
}

.tab-item.active .tab-text {
	color: #F9C830; /* Glow Neon */
	font-size: 18px;
	font-weight: 800;
}

.active-indicator {
	position: absolute;
	bottom: -4px;
	left: 0;
	right: 0;
	height: 3px;
	background: #F9C830;
	border-radius: 2px;
	box-shadow: 0 0 10px rgba(204, 255, 0, 0.6);
}
</style>
