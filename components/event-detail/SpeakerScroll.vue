<template>
	<view class="card">
		<view class="sec-header">
			<text class="sec-title">分享嘉宾</text>
			<text class="link-more" @tap="viewAll">全部 6 位 →</text>
		</view>
		<view class="speaker-scroll-wrapper">
		<scroll-view class="speaker-scroll" scroll-x :show-scrollbar="false">
				<view class="sp-card" v-for="(speaker, index) in speakers" :key="index">
					<image :src="speaker.avatar" class="sp-avatar" mode="aspectFill" />
					<text class="sp-name">{{ speaker.name }}</text>
					<text class="sp-role">{{ speaker.role }}</text>
				</view>
			</scroll-view>
			<view class="scroll-hint left"></view>
			<view class="scroll-hint right"></view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'SpeakerScroll',
	data() {
		return {
			speakers: [
				{
					name: '李明远',
					role: '红杉资本·合伙人',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Li&backgroundColor=e0c3fc'
				},
				{
					name: '王建国',
					role: '智联AI·创始人',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wang&backgroundColor=fef3c7'
				},
				{
					name: '张晓华',
					role: '深度科技·CEO',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang&backgroundColor=d1fae5'
				},
				{
					name: '陈思远',
					role: '未来实验室·首席科学家',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chen&backgroundColor=fee2e2'
				},
				{
					name: '刘畅',
					role: '星辰资本·投资总监',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Liu&backgroundColor=ede9fe'
				},
				{
					name: '周一帆',
					role: '云际科技·联合创始人',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhou&backgroundColor=dcfce7'
				}
			]
		};
	},
	methods: {
		viewAll() {
			uni.showToast({
				title: '查看全部嘉宾',
				icon: 'none'
			});
		}
	}
}
</script>

<style scoped>
.card {
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
	animation: slideUp 0.6s 0.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	opacity: 0;
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(40rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.sec-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 32rpx;
}

.sec-title {
	font-size: 32rpx;
	font-weight: 800;
}

.link-more {
	font-size: 24rpx;
	color: #6C5DD3;
	font-weight: 600;
}

.speaker-scroll-wrapper {
	position: relative;
	margin: 0 -40rpx;
	padding: 0 40rpx;
}

.speaker-scroll {
	white-space: nowrap;
	display: flex;
	gap: 24rpx;
}

.scroll-hint {
	position: absolute;
	top: 0;
	bottom: 0;
	width: 90rpx;
	pointer-events: none;
	z-index: 2;
	display: flex;
	align-items: center;
}

.scroll-hint.left {
	left: 0;
	background: linear-gradient(90deg, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%);
}

.scroll-hint.right {
	right: 40rpx;
	justify-content: flex-end;
	background: linear-gradient(270deg, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%);
}

.hint-text {
	font-size: 20rpx;
	color: #9CA3AF;
	background: rgba(17, 24, 39, 0.72);
	padding: 6rpx 16rpx;
	border-radius: 999rpx;
	margin-right: 8rpx;
	color: #F9FAFB;
}

.sp-card {
	display: inline-block;
	min-width: 180rpx;
	text-align: center;
	padding: 16rpx 12rpx;
	border: 1px solid #F3F4F6;
	border-radius: 32rpx;
	margin-right: 20rpx;
}

.sp-card:last-child {
	margin-right: 0;
}

.sp-avatar {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	margin-bottom: 16rpx;
	border: 2px solid #C4F82B;
}

.sp-name {
	font-size: 26rpx;
	font-weight: 700;
	display: block;
}

.sp-role {
	font-size: 20rpx;
	color: #6B7280;
	display: block;
	margin-top: 4rpx;
	transform: scale(0.9);
}
</style>
