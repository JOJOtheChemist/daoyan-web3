<template>
	<view class="hero-container">
		<!-- Layout Update: Removed static cards, added scroll view -->
		<!-- Main Large Card -->
		<view class="large-card icon-card">
			<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="card-bg" mode="aspectFill"></image>
			<view class="overlay-gradient"></view>

			<view class="overlay-gradient"></view>

			<view class="card-content">
				<view class="text-content">
					<view style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
						<view class="tag-camp">创投圈</view>
						<text class="time-remaining">线下社交</text>
					</view>
					<view class="card-title">中关村创投<br>产品路演派对</view>
					<view class="card-subtitle">产品曝光 · 深度链接 · 资源置换</view>
				</view>
				
				<view class="hero-btn" @click="goToDetail">
					了解更多 <text class="arrow">-></text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightGridHero',
		methods: {
			goToDetail() {
				// Navigate to detail page
				uni.showToast({
					title: '跳转详情页...',
					icon: 'none'
				})
				// uni.navigateTo({ url: '/pages/night-party/detail' })
			}
		}
	}
</script>

<style scoped>
	.hero-container {
		display: flex;
		flex-direction: column;
		gap: 16px;
		/* Height is determined by content now, removed fixed height */
	}

	.large-card {
		width: 100%;
		height: 280px; 
		position: relative;
		border-radius: 0; /* No rounded corners */
		overflow: hidden;
		flex-shrink: 0;
        z-index: 0;
	}

	.card-bg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		opacity: 0.8;
        transform: scale(1.1);
        transform-origin: center center;
        object-position: 25% center;
	}

	.overlay-gradient {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: linear-gradient(to top, #050505, transparent, transparent);
	}

	.tag-top-right {
		position: absolute;
		top: 16px;
		right: 16px;
		background: rgba(204, 255, 0, 0.9);
		backdrop-filter: blur(4px);
		color: #050505;
		padding: 6px 12px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 700;
		box-shadow: 0 0 10px rgba(204, 255, 0, 0.5);
        z-index: 10;
	}

	.tag-top-left {
		position: absolute;
		top: 16px;
		left: 16px;
		background: rgba(30, 30, 30, 0.6);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(255, 255, 255, 0.08);
		padding: 6px 12px;
		border-radius: 999px;
		display: flex;
		align-items: center;
		gap: 6px;
        z-index: 10;
	}

	.dot-purple {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background-color: #B547FF;
	}
    
    .tag-top-left text {
        font-size: 10px;
        font-weight: 500;
        color: white;
    }
    
    .pulse-dot {
    	width: 8px;
    	height: 8px;
    	background-color: #ef4444; /* Red pulse */
    	border-radius: 50%;
    	animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
    	0%, 100% { opacity: 1; }
    	50% { opacity: 0.5; }
    }

	.card-content {
		position: absolute;
		bottom: 90px;
		left: 20px;
		right: 20px;
        z-index: 10;
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
	}

	.text-content {
		flex: 1;
		margin-right: 12px;
	}

	.tag-camp {
		padding: 4px 8px;
		border-radius: 6px;
		background: rgba(255, 255, 255, 0.2);
		backdrop-filter: blur(4px);
		font-size: 10px;
		text-transform: uppercase;
		font-weight: 700;
		color: white;
	}

	.time-remaining {
		font-size: 12px;
		color: #CCFF00;
		font-weight: 500;
	}

	.card-title {
		font-size: 24px;
		font-weight: 900;
		line-height: 1.1;
		margin-bottom: 4px;
		color: white;
	}

	.card-subtitle {
		font-size: 12px;
		color: #d1d5db; /* gray-300 */
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		margin-bottom: 0; /* Align with bottom of button */
	}
	
	.hero-btn {
		background: rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.1);
		color: #ffffff;
		padding: 6px 16px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 500;
		display: flex;
		align-items: center;
		gap: 4px;
		flex-shrink: 0;
		margin-bottom: 2px; /* Slight visual adjustment */
	}
	
	.arrow {
		font-family: monospace; /* ensure arrow looks right */
	}
</style>
