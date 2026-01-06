<template>
	<view class="page-root">
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
			<view class="bg-orb bg-orb-3"></view>
		</view>
		
		<view class="content">
			<night-planet-flow ref="planetFlow" />
		</view>
		<NightBottomBar :activeTab="2" />
	</view>
</template>

<script>
import NightPlanetFlow from '@/components/night/night-planet-flow.vue'
import NightBottomBar from '@/components/night/night-bottom-bar.vue'

export default {
	components: {
		NightPlanetFlow,
		NightBottomBar
	},
	data() {
		return {
			title: '中关村创坛'
		}
	},
	onShow() {
		uni.hideTabBar()
	},
	onLoad() {

	},
	onShareAppMessage() {
		return {
			title: '中关村创坛 - 科技与创新的未来',
			path: '/pages/index/index?inviter_id=' + uni.getStorageSync('user_id')
		}
	},
	onShareTimeline() {
		return {
			title: '中关村创坛 - 科技与创新的未来',
			query: 'inviter_id=' + uni.getStorageSync('user_id')
		}
	},
	onReachBottom() {
		if (this.$refs.planetFlow && this.$refs.planetFlow.onReachBottomTrigger) {
			this.$refs.planetFlow.onReachBottomTrigger()
		}
	},
	methods: {

	}
}
</script>

<style>
	page {
		background-color: #050505;
	}
</style>

<style scoped>
	.page-root {
		min-height: 100vh;
		position: relative;
	}

	.fixed-bg {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1;
		pointer-events: none;
		overflow: hidden;
	}

	.bg-orb {
		position: absolute;
		width: 800rpx;
		height: 800rpx;
		border-radius: 50%;
		filter: blur(120rpx);
		opacity: 0.45;
	}

	.bg-orb-1 {
		background: #CCFF00;
		top: 15%;
		right: -300rpx;
		animation: float 18s infinite ease-in-out;
	}

	.bg-orb-2 {
		background: #3A41C6;
		bottom: 10%;
		left: -300rpx;
		opacity: 0.4;
		width: 900rpx;
		height: 900rpx;
		animation: float 22s infinite ease-in-out reverse;
	}

	.bg-orb-3 {
		background: #CCFF00;
		bottom: -200rpx;
		right: -200rpx;
		opacity: 0.35;
		width: 750rpx;
		height: 750rpx;
		animation: float 25s infinite ease-in-out;
	}

	@keyframes float {
		0%, 100% { transform: translate(0, 0); }
		50% { transform: translate(80rpx, -100rpx); }
	}

	.content {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: transparent; 
		padding-bottom: 240rpx; /* Space for bottom bar */
		box-sizing: border-box;
		position: relative;
		z-index: 5;
	}
</style>
