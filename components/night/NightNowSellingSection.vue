<template>
	<view class="now-selling-section">
		<view class="section-header">
			<view class="title-row">
				<text class="title">热门派对</text>
				<view class="pulse-dot"></view>
			</view>
		</view>
		
		<scroll-view class="activities-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<!-- Activity 1 -->
			<view class="activity-card" @click="goToActivityDetail">
				<view class="activity-img-wrap">
					<image src="/static/party-images/海报横版1.jpg" class="activity-img" mode="aspectFill"></image>
					<view class="status-badge">热卖中</view>
				</view>
				<view class="activity-info">
					<view>
						<text class="activity-title">沉浸式光影展</text>
						<text class="date">12.28 周六</text>
					</view>
					<view class="price-row">
						<text class="price">¥199</text>
						<button class="btn-action">抢票</button>
					</view>
				</view>
			</view>

			<!-- Activity 2 -->
			<view class="activity-card" @click="goToActivityDetail">
				<view class="activity-img-wrap">
					<image src="/static/party-images/文字少2.png" class="activity-img" mode="aspectFill"></image>
					<view class="status-badge bg-lime">免费</view>
				</view>
				<view class="activity-info">
					<view>
						<text class="activity-title">Web3 酒会</text>
						<text class="date">12.29 周日</text>
					</view>
					<view class="price-row">
						<text class="price text-lime">Free</text>
						<button class="btn-action btn-lime">报名</button>
					</view>
				</view>
			</view>

			<!-- Activity 3 -->
			<view class="activity-card" @click="goToEventReview">
				<view class="activity-img-wrap">
					<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="activity-img" mode="aspectFill"></image>
					<view class="status-badge">快闪</view>
				</view>
				<view class="activity-info">
					<view>
						<text class="activity-title">圣诞特别活动</text>
						<text class="date">12.25 今天</text>
					</view>
					<view class="price-row">
						<text class="price">¥99</text>
						<button class="btn-action">去看看</button>
					</view>
				</view>
			</view>
			
			<view style="width: 16px; flex-shrink: 0;"></view> <!-- Padding right -->
		</scroll-view>
	</view>
</template>

<script>
	/**
	 * Section component for "Now Selling" activities.
	 * Extracted from Hero component.
	 */
	export default {
		name: 'NightNowSellingSection',
		methods: {
			goToActivityDetail() {
				uni.navigateTo({
					url: '/pages/activity-detail/activity-detail'
				})
			},
			goToEventReview() {
				uni.navigateTo({
					url: '/pages/event-review/index'
				})
			}
		}
	}
</script>

<style scoped>
	.now-selling-section {
		width: 100%;
		position: relative;
		z-index: 20;
		/* Critical: Overlap hero image. Reduced to -80px to clear the Hero Text (bottom: 90px) */
		margin-top: -80px; 
		/* Critical: Push content below down */
        padding-bottom: 12px;
		padding-left: 16px;
	}

	.section-header {
		display: flex;
		align-items: center;
		padding: 0 8px;
		margin-bottom: 4px;
	}
	
	.title-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	
	.title {
		font-weight: 700;
		font-size: 16px;
		color: #F1F1F1;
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

	.activities-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		height: 260px;
		padding-top: 0;
	}

	.activity-card {
		width: 260px;
		min-width: 260px;
		height: 240px;
		background-color: #121212;
		border-radius: 28px;
		padding: 4px;
		margin-right: 16px;
		display: inline-flex;
		flex-direction: column;
		border: 1px solid rgba(255, 255, 255, 0.05);
		flex-shrink: 0; 
		box-shadow: 0 4px 12px rgba(0,0,0,0.3);
	}

	.activity-img-wrap {
		width: 100%;
		height: 128px;
		position: relative;
		border-radius: 24px;
		overflow: hidden;
	}

	.activity-img {
		width: 100%;
		height: 100%;
	}

	.status-badge {
		position: absolute;
		top: 8px;
		left: 8px;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		color: white;
		font-size: 10px;
		padding: 4px 8px;
		border-radius: 999px;
	}
	.bg-lime { background-color: #CCFF00; color: #050505; font-weight: 700; }

	.activity-info {
		padding: 16px;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.activity-title {
		font-size: 16px;
		font-weight: 700;
		color: #F1F1F1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.date {
		font-size: 11px;
		color: #6b7280;
		margin-top: 4px;
		display: block;
	}

	.price-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		margin-top: 8px;
	}

	.price {
		font-size: 18px;
		font-weight: 900;
		color: #F1F1F1;
	}
	.text-lime { color: #CCFF00; }

	.btn-action {
		background-color: #1E1E1E;
		color: white;
		padding: 4px 12px;
		border-radius: 999px;
		font-size: 11px;
		font-weight: 700;
		border: 1px solid rgba(255,255,255,0.1);
		margin: 0;
		line-height: 20px;
	}

	.btn-lime {
		background-color: #CCFF00;
		color: #050505;
		border: none;
	}
</style>
