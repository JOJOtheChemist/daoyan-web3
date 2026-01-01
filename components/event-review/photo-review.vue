<template>
	<view class="photo-review-card">
		<view class="card-head">
			<view class="head-title">📸 精彩瞬间 Recap</view>
			<text class="head-link" v-if="photos && photos.length > 0" @tap="onViewAll">查看全部 {{ totalCount }} 张 →</text>
		</view>
		
		<view class="gallery-grid" v-if="photos && photos.length > 0">
			<view class="g-item g-large" @tap="onPhotoTap(0)">
				<text class="g-tag">After Party</text>
				<image v-if="photos[0]" :src="photos[0].url" class="g-img" mode="aspectFill" />
			</view>
			<view class="g-item" @tap="onPhotoTap(1)">
				<view v-if="photos[1] && photos[1].isVideo" class="video-badge">
					<text class="play-icon">▶</text>
				</view>
				<image v-if="photos[1]" :src="photos[1].url" class="g-img" mode="aspectFill" />
			</view>
			<view class="g-item" @tap="onPhotoTap(2)">
				<view class="count-badge">+{{ remainingCount }}</view>
				<image v-if="photos[2]" :src="photos[2].url" class="g-img" mode="aspectFill" />
			</view>
		</view>
		
		<view class="empty-gallery" v-else>
			<view class="empty-glow"></view>
			<text class="empty-icon">📷</text>
			<text class="empty-text">精彩照片整理中</text>
			<text class="empty-subtext">敬请期待...</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'PhotoReview',
	props: {
		photos: {
			type: Array,
			default: () => []
		},
		totalCount: {
			type: Number,
			default: 0
		}
	},
	computed: {
		remainingCount() {
			return Math.max(0, this.totalCount - 3);
		}
	},
	methods: {
		onViewAll() {
			this.$emit('view-all');
		},
		onPhotoTap(index) {
			this.$emit('photo-tap', index);
		}
	}
}
</script>

<style scoped>
.photo-review-card {
	background: rgba(30, 30, 30, 0.6);
	backdrop-filter: blur(40rpx);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 48rpx;
	padding: 48rpx 40rpx 60rpx 40rpx;
	margin-bottom: 24rpx;
	position: relative;
	overflow: hidden;
}

.card-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 32rpx;
}

.head-title {
	font-size: 32rpx;
	font-weight: 800;
	color: #F1F1F1;
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.head-title::before {
	content: '';
	width: 8rpx;
	height: 32rpx;
	background: #D4FF00;
	border-radius: 4rpx;
	box-shadow: 0 0 12rpx rgba(212, 255, 0, 0.5);
}

.head-link {
	font-size: 24rpx;
	color: #D4FF00;
	font-weight: 600;
	opacity: 0.8;
}

.gallery-grid {
	display: grid;
	grid-template-columns: 1.8fr 1fr;
	grid-template-rows: 180rpx 180rpx;
	gap: 16rpx;
}

.g-item {
	position: relative;
	border-radius: 24rpx;
	overflow: hidden;
	background: #1A1A1A;
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.g-img {
	width: 100%;
	height: 100%;
}

.g-large {
	grid-row: span 2;
}

.video-badge {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 64rpx;
	height: 64rpx;
	background: rgba(0, 0, 0, 0.4);
	backdrop-filter: blur(8rpx);
	border-radius: 50%;
	border: 2rpx solid rgba(255, 255, 255, 0.4);
	display: flex;
	align-items: center;
	justify-content: center;
}

.play-icon {
	font-size: 24rpx;
	color: #D4FF00;
	margin-left: 4rpx;
}

.count-badge {
	position: absolute;
	bottom: 12rpx;
	right: 12rpx;
	background: rgba(0, 0, 0, 0.7);
	color: #D4FF00;
	font-size: 20rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	font-weight: 700;
	border: 1px solid rgba(212, 255, 0, 0.3);
}

.g-tag {
	position: absolute;
	top: 20rpx;
	left: 20rpx;
	background: #D4FF00;
	color: #000;
	font-size: 18rpx;
	font-weight: 900;
	padding: 4rpx 16rpx;
	border-radius: 4rpx;
	text-transform: uppercase;
	z-index: 2;
}

.empty-gallery {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 80rpx 0;
	background: rgba(255, 255, 255, 0.03);
	border-radius: 32rpx;
	border: 1px dashed rgba(255, 255, 255, 0.1);
	position: relative;
	overflow: hidden;
}

.empty-glow {
	position: absolute;
	width: 120rpx;
	height: 120rpx;
	background: #D4FF00;
	filter: blur(60rpx);
	opacity: 0.1;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
}

.empty-icon {
	font-size: 72rpx;
	margin-bottom: 24rpx;
	filter: drop-shadow(0 0 10rpx rgba(212, 255, 0, 0.2));
}

.empty-text {
	font-size: 30rpx;
	color: #F1F1F1;
	font-weight: 600;
	margin-bottom: 8rpx;
}

.empty-subtext {
	font-size: 24rpx;
	color: #D4FF00;
	opacity: 0.6;
	letter-spacing: 4rpx;
}
</style>
