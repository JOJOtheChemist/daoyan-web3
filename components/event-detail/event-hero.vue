<template>
	<view class="hero-section">
		<!-- Image Swiper for multiple images -->
		<view class="swiper-container" v-if="activity && hasImages">
			<swiper 
				class="image-swiper" 
				circular 
				:indicator-dots="imageList.length > 1"
				indicator-active-color="#F9C830"
				indicator-color="rgba(255, 255, 255, 0.3)"
			>
				<swiper-item v-for="(img, idx) in imageList" :key="idx">
					<image :src="img" mode="aspectFill" class="swiper-img" @click="previewImage(idx)"></image>
				</swiper-item>
			</swiper>
			<view class="hero-overlay"></view>
		</view>
		
		<!-- Fallback orbs when no images -->
		<view class="orb orb-1" v-if="!hasImages"></view>
		<view class="orb orb-2" v-if="!hasImages"></view>
		
		<!-- Navigation bar -->
		<view class="nav-bar">
			<view class="icon-btn" @tap="goBack">
				<text class="icon">←</text>
			</view>
			<view class="icon-btn" @tap="onShare">
				<text class="icon">⋯</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'EventHero',
	props: {
		activity: {
			type: Object,
			default: () => ({})
		}
	},
	computed: {
		imageList() {
			// Priority: images array > cover_image as single item > empty array
			if (this.activity && this.activity.images && this.activity.images.length > 0) {
				return this.activity.images;
			} else if (this.activity && this.activity.cover_image) {
				return [this.activity.cover_image];
			}
			return [];
		},
		hasImages() {
			return this.imageList.length > 0;
		}
	},
	methods: {
		goBack() {
			// 检查页面栈，如果只有一个页面（没有上一页），则跳转到首页
			const pages = getCurrentPages()
			if (pages.length <= 1) {
				// 没有上一页，跳转到首页
				uni.switchTab({
					url: '/pages/index/index'
				})
			} else {
				// 有上一页，正常返回
				uni.navigateBack()
			}
		},
		onShare() {
			uni.showToast({
				title: '分享功能',
				icon: 'none'
			});
		},
		previewImage(current) {
			if (this.imageList.length > 0) {
				uni.previewImage({
					current: current,
					urls: this.imageList
				});
			}
		}
	}
}
</script>

<style scoped>
.hero-section {
	height: 520rpx;
	background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
	position: relative;
	overflow: hidden;
}

/* Swiper Container */
.swiper-container {
	width: 100%;
	height: 100%;
	position: absolute;
	top: 0;
	left: 0;
	background: #000;
}

.image-swiper {
	width: 100%;
	height: 100%;
}

.swiper-img {
	width: 100%;
	height: 100%;
}

.hero-overlay {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 40%, rgba(0,0,0,0.6) 100%);
	z-index: 1;
}

.orb {
	position: absolute;
	border-radius: 50%;
	filter: blur(120rpx);
	opacity: 0.5;
	animation: float 8s infinite ease-in-out;
}

.orb-1 {
	width: 320rpx;
	height: 320rpx;
	background: #F9C830;
	top: -60rpx;
	right: -80rpx;
}

.orb-2 {
	width: 400rpx;
	height: 400rpx;
	background: #3A41C6;
	bottom: -100rpx;
	left: -100rpx;
	animation-delay: 2s;
}

@keyframes float {
	0%, 100% { transform: translate(0, 0) scale(1); }
	50% { transform: translate(30rpx, -50rpx) scale(1.1); }
}

.nav-bar {
	position: absolute;
	top: 40rpx; /* Increased top padding for better status bar clearance */
	left: 0;
	width: 100%;
	padding: 32rpx 40rpx;
	display: flex;
	justify-content: space-between;
	z-index: 10;
}

.icon-btn {
	background: rgba(255, 255, 255, 0.05);
	backdrop-filter: blur(20rpx);
	border-radius: 50%;
	width: 80rpx;
	height: 80rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	border: 1px solid rgba(255, 255, 255, 0.1);
	transition: all 0.2s ease;
}

.icon-btn:active {
	background: rgba(204, 255, 0, 0.2);
	transform: scale(0.9);
}

.icon {
	color: #F9C830;
	font-size: 44rpx;
	font-weight: 400;
}
</style>
