<template>
	<view style="padding: 0 16px; margin-bottom:4px; margin-top: 10px;">
		<view class="comment-bubbles">
			<view class="bubble">
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=1" class="bubble-img"></image>
				<text>Alex: 昨天的活动太棒了！</text>
			</view>
			<view class="bubble" style="animation-delay: 1s;">
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=2" class="bubble-img"></image>
				<text>Sam: 什么时候再开Sora课？</text>
			</view>
			<view class="bubble" style="animation-delay: 2s;">
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=3" class="bubble-img"></image>
				<text>Luna: 积分兑换到了门票，开心！</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'XlabBubbles'
	}
</script>

<style scoped>
	.comment-bubbles {
		display: flex;
		gap: 8px;
		overflow-x: hidden;
		/* mask-image is not fully supported in MP, removing or using workaround if critical. 
           Keeping it might work in some webviews or ignored. */
		-webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
		mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
	}

	.bubble {
		background: rgba(255, 255, 255, 0.9);
		border: 1px solid #e0e7ff;
		padding: 6px 12px;
		border-radius: 50px;
		font-size: 10px;
		color: #64748b;
		white-space: nowrap;
		display: flex;
		align-items: center;
		gap: 6px;
		animation: float 10s infinite ease-in-out;
	}
	
	.bubble-img {
		width: 16px; 
		height: 16px; 
		border-radius: 50%;
	}

	@keyframes float {
		0%,
		100% {
			transform: translateY(0);
		}

		50% {
			transform: translateY(-3px);
		}
	}
</style>
