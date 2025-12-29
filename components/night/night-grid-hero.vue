<template>
	<view class="hero-container">
		<!-- Layout Update: Removed static cards, added scroll view -->
		<!-- Main Large Card -->
		<view class="large-card icon-card">
			<!-- Skeleton State -->
			<template v-if="loading">
				<view class="card-bg sk-bg"></view>
				<view class="card-content">
					<view class="text-content">
						<view style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
							<view class="sk-tag sk-bg"></view>
							<view class="sk-meta sk-bg"></view>
						</view>
						<view class="sk-title sk-bg" style="width: 180px; height: 32px;"></view>
						<view class="sk-title sk-bg" style="width: 140px; height: 32px; margin-top: 8px;"></view>
						<view class="sk-subtitle sk-bg" style="margin-top: 16px;"></view>
					</view>
				</view>
			</template>

			<!-- Normal State -->
			<template v-else>
				<view class="card-bg"></view>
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
					
					<view class="more-link" @click="goToDetail">
						<text>更多</text>
						<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
							<polyline points="9 18 15 12 9 6"></polyline>
						</svg>
					</view>
				</view>
			</template>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightGridHero',
		props: {
			loading: {
				type: Boolean,
				default: false
			}
		},
		methods: {
			goToDetail() {
				// Navigate to detail page
				uni.showToast({
					title: '跳转详情页...',
					icon: 'none'
				})
				// uni.navigateTo({ url: '/pages/night-party/detail' })
			},
			handleShare() {
				uni.showToast({
					title: '分享功能开发中...',
					icon: 'none'
				})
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
		background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
	}

	.overlay-gradient {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: linear-gradient(to top, #050505, transparent, transparent);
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

	.title-row {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		margin-bottom: 4px;
	}

	.card-title {
		font-size: 24px;
		font-weight: 900;
		line-height: 1.1;
		color: white;
	}

	.more-link {
		font-size: 11px;
		color: #CCFF00;
		font-weight: 700;
		display: flex;
		align-items: center;
		gap: 4px;
		background: rgba(204, 255, 0, 0.08);
		border: 1px solid rgba(204, 255, 0, 0.2);
		padding: 3px 10px;
		border-radius: 999px;
		transition: all 0.2s ease;
		margin-bottom: 1px; /* Visual baseline tweak */
	}

	.more-link:active {
		transform: scale(0.95);
		background: rgba(204, 255, 0, 0.2);
	}


	.card-subtitle {
		font-size: 12px;
		color: #d1d5db; /* gray-300 */
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	
	.arrow {
		font-family: monospace; /* ensure arrow looks right */
	}

	/* Skeleton Styles */
	.sk-bg {
		background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 37%, #1a1a1a 63%);
		background-size: 400% 100%;
		animation: skeleton-loading 1.4s ease infinite;
	}

	@keyframes skeleton-loading {
		0% { background-position: 100% 50%; }
		100% { background-position: 0 50%; }
	}

	.sk-tag {
		width: 40px;
		height: 14px;
		border-radius: 4px;
	}

	.sk-meta {
		width: 60px;
		height: 14px;
		border-radius: 4px;
	}

	.sk-title {
		border-radius: 6px;
	}

	.sk-subtitle {
		width: 200px;
		height: 14px;
		border-radius: 4px;
	}
</style>
