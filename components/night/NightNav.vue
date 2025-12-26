<template>
	<view class="nav-container">
		<view class="glass-nav">
			<view class="logo-group">
				<view class="logo-icon">P.</view>
				<text class="logo-text">PARTY_FLOW</text>
			</view>
			<view class="action-group">
				<button class="btn-discover">发现</button>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightNav'
	}
</script>

<style scoped>
	.nav-container {
		position: fixed;
		top: 16px;
		left: 0;
		right: 0;
		z-index: 50;
		display: flex;
		justify-content: center;
		padding: 0 16px;
	}

	.glass-nav {
		background: rgba(30, 30, 30, 0.6);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 999px;
		padding: 8px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		max-width: 448px; /* max-w-md */
		box-shadow: 0 25px 50px -12px rgba(181, 71, 255, 0.2);
	}

	.logo-group {
		display: flex;
		align-items: center;
		padding: 0 12px;
		gap: 12px;
	}

	.logo-icon {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background-color: #CCFF00;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 900;
		color: #050505;
		font-size: 12px;
		animation: pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
	}

	.logo-text {
		font-weight: 700;
		font-size: 14px;
		letter-spacing: -0.025em;
		color: #F1F1F1;
	}

	.action-group {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.btn-discover {
		background-color: #1E1E1E;
		color: #F1F1F1;
		font-size: 12px;
		padding: 8px 16px;
		border-radius: 999px;
		font-weight: 500;
		border: none;
        margin: 0;
        line-height: 1.5;
	}

	.btn-post {
		background-color: #CCFF00;
		color: #050505;
		font-size: 12px;
		padding: 8px 16px;
		border-radius: 999px;
		font-weight: 700;
		border: none;
		box-shadow: 0 0 15px rgba(204, 255, 0, 0.4);
        margin: 0;
        line-height: 1.5;
	}
    
    button::after { border: none; }

	@keyframes pulse-slow {
		0%, 100% { opacity: 1; }
		50% { opacity: .5; }
	}
</style>
