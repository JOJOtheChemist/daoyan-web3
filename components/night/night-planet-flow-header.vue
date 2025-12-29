<template>
	<view class="planet-flow-header" :style="{ paddingTop: statusBarHeight + 'px' }">
		<!-- Title Row with Layout Toggle pill -->
		<view class="header-title-row">
			<view class="title-left">
				<view class="main-title-row">
					<text class="page-title-main">星球发现</text>
					<view class="pulse-dot"></view>
				</view>
				<text class="page-subtitle">探索创投新灵感</text>
			</view>
			
			<!-- Segmented Layout Control (Both modes visible) -->
			<view class="segmented-control" @click="$emit('toggle-layout')">
				<view class="control-bg" :class="{ 'is-right': isSingle }"></view>
				<view class="control-item" :class="{ active: !isSingle }">
					<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
						<rect x="3" y="3" width="7" height="7"></rect>
						<rect x="14" y="3" width="7" height="7"></rect>
						<rect x="14" y="14" width="7" height="7"></rect>
						<rect x="3" y="14" width="7" height="7"></rect>
					</svg>
					<text class="control-text">双列</text>
				</view>
				<view class="control-item" :class="{ active: isSingle }">
					<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
						<line x1="3" y1="6" x2="21" y2="6"></line>
						<line x1="3" y1="12" x2="21" y2="12"></line>
						<line x1="3" y1="18" x2="21" y2="18"></line>
					</svg>
					<text class="control-text">单列</text>
				</view>
			</view>
		</view>

		<view class="tabs-container">
			<view 
				v-for="(tab, index) in tabs" 
				:key="index"
				class="tab-item"
				:class="{ active: activeTab === index }"
				@click="$emit('update:activeTab', index)"
			>
				<text class="tab-text">{{ tab.name }} {{ tab.icon }}</text>
				<view class="active-indicator" v-if="activeTab === index"></view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightPlanetFlowHeader',
	props: {
		activeTab: {
			type: Number,
			default: 0
		},
		isSingle: {
			type: Boolean,
			default: false
		}
	},
	data() {
		const sys = uni.getSystemInfoSync();
		return {
			statusBarHeight: sys.statusBarHeight + 20, 
			tabs: [
				{ name: '推荐', icon: '🔥' },
				{ name: '最新', icon: '✨' },
				{ name: '口碑', icon: '💬' }
			]
		}
	}
}
</script>

<style scoped>
.planet-flow-header {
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
	justify-content: space-between;
	align-items: flex-end; /* Align to baseline of subtitle */
	margin-bottom: 16px;
	padding-left: 4px;
}

.title-left {
	display: flex;
	flex-direction: column;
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

/* Segmented Control Styles */
.segmented-control {
	display: flex;
	background: rgba(255, 255, 255, 0.05);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 99px;
	padding: 2px;
	position: relative;
	width: 100px;
	height: 28px;
	margin-bottom: 2px;
}

.control-bg {
	position: absolute;
	top: 2px;
	left: 2px;
	width: 48px;
	height: 24px;
	background: #CCFF00;
	border-radius: 99px;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	z-index: 1;
	box-shadow: 0 2px 8px rgba(204, 255, 0, 0.4);
}

.control-bg.is-right {
	transform: translateX(48px);
}

.control-item {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 4px;
	position: relative;
	z-index: 2;
	transition: all 0.3s ease;
}

.control-text {
	font-size: 11px;
	font-weight: 700;
	color: #64748b;
}

.control-item.active .control-text,
.control-item.active {
	color: #050505;
}

.control-item.active .control-text {
	color: #050505;
}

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
	color: #CCFF00; /* Glow Neon */
	font-size: 18px;
	font-weight: 800;
}

.active-indicator {
	position: absolute;
	bottom: -4px;
	left: 0;
	right: 0;
	height: 3px;
	background: #CCFF00;
	border-radius: 2px;
	box-shadow: 0 0 10px rgba(204, 255, 0, 0.6);
}
</style>
