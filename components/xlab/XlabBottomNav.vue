<template>
	<view class="bottom-nav">
		<view class="nav-icon active">🏠</view>
		<view class="nav-icon">🌍</view>
		<view class="nav-main-btn">＋</view>
		<view class="nav-icon">💬</view>
		<view class="nav-icon">👤</view>
	</view>
</template>

<script>
	export default {
		name: 'XlabBottomNav'
	}
</script>

<style scoped>
	.bottom-nav {
		position: fixed;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		width: 92%;
		max-width: 440px; /* Assuming fit within 480px, but responsive safe */
		background: rgba(30, 41, 59, 0.95);
		backdrop-filter: blur(10px);
		border-radius: 50px;
		padding: 12px 24px;
        box-sizing: border-box;
		display: flex;
		justify-content: space-between;
		align-items: center;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
		z-index: 999;
	}

	.nav-icon {
		font-size: 22px;
		color: #94a3b8;
		cursor: pointer;
	}

	.nav-icon.active {
		color: #fff;
		text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
	}

	.nav-main-btn {
		width: 48px;
		height: 48px;
		background: linear-gradient(135deg, #6366f1, #f43f5e);
		border-radius: 50%;
		margin-top: -24px; /* pulling it up */
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24px;
		color: white;
		border: 4px solid #f8fafc; /* match body bg */
		box-shadow: 0 8px 20px rgba(99, 102, 241, 0.4);
	}
</style>
