<template>
	<view class="scroll-section">
		<view class="section-header" style="padding-left:16px;">
			<view class="h-title">会员专属活动</view>
		</view>
		<scroll-view class="event-scroll" scroll-x="true" enable-flex="true">
			<view class="event-card" style="background: linear-gradient(135deg, rgba(139, 92, 246, 0.95), rgba(219, 39, 119, 0.95));">
				<view class="event-badge">VIP</view>
				<view class="event-content">
					<text class="event-title">👑 月度会员沙龙</text>
					<text class="event-time">📅 每月最后一个周五</text>
					<text class="event-location">📍 仅限会员参加</text>
				</view>
			</view>
			
			<view class="event-card" style="background: linear-gradient(135deg, rgba(251, 146, 60, 0.95), rgba(234, 88, 12, 0.95));">
				<view class="event-badge">限时</view>
				<view class="event-content">
					<text class="event-title">🎟️ 免费活动票</text>
					<text class="event-time">📅 每月赠送 2 张</text>
					<text class="event-location">📍 任意活动可用</text>
				</view>
			</view>
			
			<view class="event-card" style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95));">
				<view class="event-badge">福利</view>
				<view class="event-content">
					<text class="event-title">💰 共建收益分成</text>
					<text class="event-time">📅 高达 90% 分成</text>
					<text class="event-location">📍 专属创作权益</text>
				</view>
			</view>
			
			<view class="event-card apply-card">
				<view class="apply-icon">🎁</view>
				<text class="apply-text">开通会员</text>
				<text class="apply-desc">年卡 ¥399</text>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'XlabVip'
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
