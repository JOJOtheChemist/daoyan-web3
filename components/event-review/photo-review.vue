<template>
	<view class="photo-review-card">
		<view class="card-head">
			<view class="head-title">📸 精彩瞬间 Recap</view>
			<text class="head-link" @tap="onViewAll">查看全部 {{ totalCount }} 张 →</text>
		</view>
		<view class="gallery-grid">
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
			return this.totalCount - 3;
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
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 48rpx 40rpx 80rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
	position: relative;
}

.photo-review-card::after {
	content: "";
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	height: 24rpx;
	background: radial-gradient(circle, transparent 70%, #F6F3FF 75%) 0 0;
	background-size: 40rpx 40rpx;
	transform: rotate(180deg);
	z-index: 1;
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
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.head-title::before {
	content: '';
	width: 8rpx;
	height: 32rpx;
	background: #C4F82B;
	border-radius: 4rpx;
}

.head-link {
	font-size: 24rpx;
	color: #6C5DD3;
	font-weight: 600;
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
	background: #F3F4F6;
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
	background: rgba(255, 255, 255, 0.3);
	backdrop-filter: blur(8rpx);
	border-radius: 50%;
	border: 2rpx solid rgba(255, 255, 255, 0.6);
	display: flex;
	align-items: center;
	justify-content: center;
}

.play-icon {
	font-size: 24rpx;
	color: #fff;
	margin-left: 4rpx;
}

.count-badge {
	position: absolute;
	bottom: 12rpx;
	right: 12rpx;
	background: rgba(0, 0, 0, 0.6);
	color: #fff;
	font-size: 20rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	font-weight: 600;
}

.g-tag {
	position: absolute;
	top: 20rpx;
	left: 20rpx;
	background: #C4F82B;
	color: #1F2937;
	font-size: 20rpx;
	font-weight: 800;
	padding: 4rpx 16rpx;
	border-radius: 8rpx;
	box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}
</style>
