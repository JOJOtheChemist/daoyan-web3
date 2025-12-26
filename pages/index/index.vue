<template>
	<view class="page-root">
		<view class="content">
			<view class="square-status">
				<text class="status-title">待开发</text>
			</view>
		</view>
		<NightBottomBar :activeTab="2" />
	</view>
</template>

<script>
import NightBottomBar from '@/components/night/NightBottomBar.vue'
export default {
	components: {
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
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		background-color: #050505; /* Black theme */
		padding-bottom: 240rpx; /* Space for bottom bar */
		box-sizing: border-box;
	}

	.square-status {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding-bottom: 100px;
	}

	.status-title {
		font-size: 40rpx;
		font-weight: 700;
		color: #FFFFFF;
		letter-spacing: 2rpx;
	}
</style>
