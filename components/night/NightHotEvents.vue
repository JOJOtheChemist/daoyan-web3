<template>
	<view class="events-section">
		<view class="section-header">
			<view class="title-row">
				<text class="title">正在热卖</text>
				<view class="pulse-dot"></view>
			</view>
			<text class="action-text">查看全部 -></text>
		</view>

		<scroll-view class="events-scroll" scroll-x="true" enable-flex="true">
			<!-- Event 1 -->
			<view class="event-card border-purple">
				<view class="card-image-wrap">
					<image src="/static/party-images/海报横版1.jpg" class="card-img" mode="aspectFill"></image>
					<view class="badge-top">单场票</view>
				</view>
				<view class="card-body">
					<view class="event-title">沉浸式光影展</view>
					<view class="price-row">
						<view>
							<text class="price-old">¥299</text>
							<view class="price-current">¥199</view>
						</view>
						<button class="btn-grab">抢票</button>
					</view>
					<view class="rebate-row">
						<text class="text-gray">推荐返佣</text>
						<text class="text-lime">¥20.00</text>
					</view>
				</view>
			</view>

			<!-- Event 2 -->
			<view class="event-card border-lime">
				<view class="card-image-wrap">
					<image src="/static/party-images/文字少2.png" class="card-img grayscale" mode="aspectFill"></image>
					<view class="badge-top bg-lime">免费</view>
				</view>
				<view class="card-body">
					<view class="event-title">Web3 社区酒会</view>
					<view class="price-row">
						<view>
							<text class="price-old">需审核</text>
							<view class="price-current text-lime">FREE</view>
						</view>
						<button class="btn-signup">报名</button>
					</view>
					<view class="rebate-row">
						<text class="text-gray">浏览获得</text>
						<text class="text-purple">+50 积分</text>
					</view>
				</view>
			</view>

			<!-- VIP Card -->
			<view class="event-card border-purple-glow bg-vip">
				<view class="glow-bg-vip"></view>
				<view class="vip-header">
					<view class="vip-bg-text">VIP</view>
					<view class="vip-overlay-text">
						<text class="vip-title">全国年会员通票</text>
						<text class="vip-subtitle">Unlimited Access</text>
					</view>
				</view>
				<view class="card-body">
					<view class="price-row">
						<view class="price-current">¥399 <text class="price-unit">/年</text></view>
						<button class="btn-vip">开通</button>
					</view>
					<view class="rebate-row border-light">
						<text class="vip-benefit"><text class="check-lime">✔</text> 推荐转化享 7 折权益</text>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightHotEvents'
	}
</script>

<style scoped>
	.events-section {
		margin-top: 10px;
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 16px;
		padding: 0 8px;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.title {
		font-weight: 700;
		font-size: 18px;
		color: #F1F1F1;
	}

	.pulse-dot {
		width: 8px;
		height: 8px;
		background-color: #ef4444;
		border-radius: 50%;
		animation: pulse 2s infinite;
	}

	.action-text {
		font-size: 12px;
		color: #6b7280;
	}

	.events-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
        height: 250px; /* Safe height */
	}

	.event-card {
		width: 260px;
        height: 240px;
		background-color: #121212;
		border-radius: 28px;
		padding: 4px;
		border: 1px solid rgba(255, 255, 255, 0.05);
		margin-right: 16px;
		flex-shrink: 0;
        display: inline-block; /* Fallback */
        vertical-align: top;
	}

	.card-image-wrap {
		position: relative;
		height: 128px;
		border-radius: 24px;
		overflow: hidden;
	}

	.card-img {
		width: 100%;
		height: 100%;
	}
	
	.grayscale { filter: grayscale(100%); }

	.badge-top {
		position: absolute;
		top: 8px;
		left: 8px;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		padding: 4px 8px;
		border-radius: 999px;
		font-size: 10px;
		color: white;
	}
	.bg-lime { background-color: #CCFF00; color: #050505; font-weight: 700; }

	.card-body {
		padding: 16px;
	}

	.event-title {
		font-weight: 700;
		font-size: 16px;
		margin-bottom: 4px;
		color: #F1F1F1;
	}

	.price-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		margin-top: 12px;
	}

	.price-old {
		font-size: 12px;
		color: #6b7280;
		text-decoration: line-through;
	}

	.price-current {
		font-size: 18px;
		font-weight: 900;
		color: #F1F1F1;
	}
	.text-lime { color: #CCFF00; }

	.btn-grab {
		background-color: #1E1E1E;
		color: white;
		padding: 4px 16px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 700;
        margin: 0;
        line-height: 24px;
	}

	.btn-signup {
		background-color: #CCFF00;
		color: #050505;
		padding: 4px 16px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 700;
        margin: 0;
        line-height: 24px;
	}

	.rebate-row {
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.text-gray { font-size: 10px; color: #9ca3af; }
	.text-purple { color: #B547FF; font-weight: 700; font-size: 10px; }
	
	/* VIP Card Specifics */
	.bg-vip {
		background: linear-gradient(to bottom right, #2a2a2a, #121212);
		position: relative;
		overflow: hidden;
		border-color: rgba(181, 71, 255, 0.3);
	}
	.glow-bg-vip {
		position: absolute;
		right: -40px;
		top: -40px;
		width: 128px;
		height: 128px;
		background-color: rgba(181, 71, 255, 0.2);
		filter: blur(50px);
	}
	.vip-header {
		position: relative;
		height: 128px;
		border-radius: 24px;
		overflow: hidden;
		background-color: #B547FF;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.vip-bg-text {
		font-size: 30px;
		font-weight: 900;
		font-style: italic;
		color: rgba(255, 255, 255, 0.2);
	}
	.vip-overlay-text {
		position: absolute;
		top: 0; left: 0; right: 0; bottom: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}
	.vip-title { color: white; font-weight: 700; font-size: 18px; }
	.vip-subtitle { color: rgba(255, 255, 255, 0.8); font-size: 12px; margin-top: 4px; }
	
	.price-unit { font-size: 12px; font-weight: 400; color: #9ca3af; }
	.btn-vip {
		background-color: #B547FF;
		color: white;
		padding: 4px 16px;
		border-radius: 999px;
		font-size: 12px;
		font-weight: 700;
		box-shadow: 0 10px 15px -3px rgba(181, 71, 255, 0.3);
        margin: 0;
        line-height: 24px;
	}
	.vip-benefit { font-size: 10px; color: #d1d5db; display: flex; align-items: center; gap: 4px; }
	.check-lime { color: #CCFF00; }
    
    button::after { border: none; }

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.5; }
	}
</style>
