<template>
	<view class="page-root">
		<view class="content">
			<night-planet-flow />
		</view>
		<NightBottomBar :activeTab="2" />
	</view>
</template>

<script>
import NightPlanetFlow from '@/components/night/NightPlanetFlow.vue'
import NightBottomBar from '@/components/night/NightBottomBar.vue'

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
	methods: {

	}
}
</script>

<style scoped>
	.page-root {
		background-color: #050505;
		min-height: 100vh;
	}

	.content {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background-color: #050505; /* Black theme */
		padding-bottom: 240rpx; /* Space for bottom bar */
		box-sizing: border-box;
	}
</style>
