<template>
	<view class="scroll-section">
		<view class="section-header" style="padding-left:16px;">
			<view class="h-title">X-Lab 活动</view>
		</view>
		<scroll-view class="event-scroll" scroll-x="true" enable-flex="true">
			<view class="event-card" style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.95), rgba(168, 85, 247, 0.95));">
				<view class="event-badge">即将开始</view>
				<view class="event-content">
					<text class="event-title">AI 创业者夜话</text>
					<text class="event-time">📅 12月28日 19:00</text>
					<text class="event-location">📍 中关村创业大街</text>
				</view>
			</view>
			
			<view class="event-card" style="background: linear-gradient(135deg, rgba(236, 72, 153, 0.95), rgba(249, 115, 22, 0.95));">
				<view class="event-badge">报名中</view>
				<view class="event-content">
					<text class="event-title">Midjourney 实战工作坊</text>
					<text class="event-time">📅 1月5日 14:00</text>
					<text class="event-location">📍 线上 + 线下</text>
				</view>
			</view>
			
			<view class="event-card" style="background: linear-gradient(135deg, rgba(59, 130, 246, 0.95), rgba(14, 165, 233, 0.95));">
				<view class="event-badge">限时优惠</view>
				<view class="event-content">
					<text class="event-title">AI Agent 开发训练营</text>
					<text class="event-time">📅 1月10日 开营</text>
					<text class="event-location">📍 为期4周</text>
				</view>
			</view>
			
			<view class="event-card apply-card">
				<view class="apply-icon">✨</view>
				<text class="apply-text">发布活动</text>
				<text class="apply-desc">分享你的活动</text>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'XlabGuests'
	}
</script>

<style scoped>
	.scroll-section {
		margin-top: 24px;
	}

	.section-header {
		margin-bottom: 12px;
	}

	.h-title {
		font-size: 20px;
		font-weight: 800;
		line-height: 1;
	}

	.event-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		padding-left: 16px;
        padding-bottom: 20px;
        width: 100%;
        box-sizing: border-box;
        height: 200px;
	}

	.event-card {
		min-width: 240px;
		height: 160px;
		border-radius: 24px;
		position: relative;
		overflow: hidden;
		margin-right: 16px;
        flex-shrink: 0;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
		color: white;
	}

	.event-badge {
		position: absolute;
		top: 12px;
		right: 12px;
		background: rgba(255, 255, 255, 0.25);
		backdrop-filter: blur(10px);
		padding: 4px 12px;
		border-radius: 20px;
		font-size: 10px;
		font-weight: 700;
		border: 1px solid rgba(255, 255, 255, 0.3);
	}

	.event-content {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 20px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.4));
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.event-title {
		font-size: 16px;
		font-weight: 800;
		margin-bottom: 8px;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
	}

	.event-time,
	.event-location {
		font-size: 11px;
		opacity: 0.95;
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
	}

	.apply-card {
		background: white !important;
		border: 2px dashed #cbd5e1;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06) !important;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		color: #64748b;
	}

	.apply-icon {
		font-size: 32px;
		margin-bottom: 8px;
	}

	.apply-text {
		font-size: 14px;
		font-weight: 700;
		margin-bottom: 4px;
	}

	.apply-desc {
		font-size: 10px;
		opacity: 0.7;
	}
</style>
