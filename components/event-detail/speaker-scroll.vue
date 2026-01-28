<template>
	<view class="card" v-if="activity">
		<view class="sec-header">
			<text class="sec-title">分享嘉宾</text>
			<text class="link-more" v-if="activity.speaker_details && activity.speaker_details.length > 0" @tap="viewAll">全部 {{ activity.speaker_details.length }} 位 →</text>
		</view>
		
		<view class="speaker-scroll-wrapper" v-if="activity.speaker_details && activity.speaker_details.length > 0">
			<scroll-view class="speaker-scroll" scroll-x :show-scrollbar="false">
				<view class="sp-card" v-for="(speaker, index) in activity.speaker_details" :key="index" @tap="goGuestDetail(speaker)">
					<image :src="speaker.avatar" class="sp-avatar" mode="aspectFill" />
					<text class="sp-name">{{ speaker.name }}</text>
					<text class="sp-role">{{ speaker.title || speaker.role }}</text>
				</view>
			</scroll-view>
		</view>
		<view class="empty-placeholder" v-else>
			<text>暂无分享嘉宾信息</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'SpeakerScroll',
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},
	methods: {
		viewAll() {
			uni.showToast({
				title: '查看全部嘉宾',
				icon: 'none'
			});
		},
		goGuestDetail(speaker) {
			if (!speaker || !speaker._id) return;
			uni.navigateTo({
				url: `/pages/user-profile/user-profile?id=${speaker._id}`
			});
		}
	}
}
</script>

<style scoped>
.card {
	background: rgba(255, 255, 255, 0.03);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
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
	color: #F1F1F1;
}

.link-more {
	font-size: 24rpx;
	color: #F9C830;
	font-weight: 600;
}

.speaker-scroll-wrapper {
	position: relative;
	margin: 0 -40rpx;
}

.speaker-scroll {
	white-space: nowrap;
	padding: 0 40rpx 20rpx;
	/* 使用更接近边缘的渐变，避免看起来像是有巨大的右边距 */
	-webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
	mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
}

.empty-placeholder {
	padding: 40rpx 0;
	text-align: center;
	color: rgba(255, 255, 255, 0.3);
	font-size: 24rpx;
	border: 1px dashed rgba(255, 255, 255, 0.1);
	border-radius: 20rpx;
}

.sp-card {
	display: inline-block;
	width: 240rpx;
	text-align: center;
	padding: 24rpx 16rpx;
	background: rgba(255, 255, 255, 0.02);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 32rpx;
	margin-right: 16rpx;
	vertical-align: top;
}

.sp-card:last-child {
	margin-right: 0;
}

.sp-avatar {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	margin-bottom: 16rpx;
	border: 2px solid #F9C830;
}

.sp-name {
	font-size: 26rpx;
	font-weight: 700;
	color: #F1F1F1;
	display: block;
	/* 名称单行省略 */
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.sp-role {
	font-size: 20rpx;
	color: #94a3b8;
	display: block;
	margin-top: 4rpx;
	white-space: normal;
	word-wrap: break-word;
	line-height: 1.4;
	/* 最多显示2行 */
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	text-overflow: ellipsis;
}
</style>
