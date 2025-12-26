<template>
	<view class="top-bar">
		<view class="logo-area">X-Lab.</view>
		<view class="user-points">
			<text>⚡</text> 1,280 积分
		</view>
	</view>
</template>

<script>
	export default {
		name: 'XlabTopBar'
	}
</script>

<style scoped>
	.top-bar {
		position: sticky;
		top: 0;
		z-index: 100;
		background: rgba(255, 255, 255, 0.85);
		/* backdrop-filter might not work on all MP environments, but good to keep */
		backdrop-filter: blur(12px);
		padding: 12px 16px;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.logo-area {
		font-size: 20px;
		font-weight: 900;
		background: linear-gradient(90deg, #6366f1, #f43f5e);
		-webkit-background-clip: text;
		color: transparent;
	}

	.user-points {
		background: #e0e7ff;
		color: #6366f1;
		padding: 6px 12px;
		border-radius: 50px;
		font-size: 12px;
		font-weight: 700;
		display: flex;
		align-items: center;
		gap: 4px;
	}
</style>
