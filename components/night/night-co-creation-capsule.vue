<template>
	<view class="co-creation-capsule" @click="handleClick">
		<view class="capsule-left">
			<text class="icon">✨</text>
			<view class="text-content">
				<text class="title">独家技术支持：JOJO</text>
				<text class="subtitle">超级个体，垂类AI智能体全栈开发者+设计师 · 欢迎有好想法、资源的朋友联系，共创未来</text>
			</view>
		</view>
		<view class="capsule-btn">
			<text>立即提交 →</text>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightCoCreationCapsule',
		methods: {
			handleClick() {
				uni.navigateTo({
					url: '/pages/co-creation/index'
				})
			}
		}
	}
</script>

<style scoped>
	.co-creation-capsule {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		padding: 24rpx 28rpx;
		background: linear-gradient(135deg, rgba(204, 255, 0, 0.08) 0%, rgba(58, 65, 198, 0.08) 100%);
		border: 2rpx solid rgba(204, 255, 0, 0.3);
		border-radius: 48rpx;
	}
	
	.capsule-left {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 20rpx;
		min-width: 0;
	}
	
	.icon {
		font-size: 40rpx;
		flex-shrink: 0;
	}
	
	.text-content {
		flex: 1;
		min-width: 0;
	}
	
	.title {
		display: block;
		font-size: 26rpx;
		font-weight: 700;
		color: #CCFF00;
		margin-bottom: 6rpx;
	}
	
	.subtitle {
		display: block;
		font-size: 20rpx;
		color: rgba(255, 255, 255, 0.6);
		line-height: 1.4;
	}
	
	.capsule-btn {
		flex-shrink: 0;
		padding: 14rpx 28rpx;
		background: linear-gradient(135deg, #CCFF00 0%, #A3D400 100%);
		border-radius: 32rpx;
		font-size: 24rpx;
		font-weight: 600;
		color: #0A0A0A;
	}
</style>
