<template>
	<view class="course-hero">
		<!-- 视频封面 -->
		<view class="video-cover">
			<image :src="coverImage" mode="aspectFill" class="cover-img"></image>
			<view class="preview-tag">▶ 免费试看 {{ previewTime }}</view>
			<view class="play-btn" @tap="handlePlay">
				<text class="play-icon">▶</text>
			</view>
		</view>
		
		<!-- 课程标题区域 -->
		<view class="course-tag">{{ category }}</view>
		<view class="course-title">{{ title }}</view>
		<view class="course-subtitle" v-if="subtitle">{{ subtitle }}</view>
	</view>
</template>

<script>
export default {
	name: 'CourseHero',
	props: {
		coverImage: {
			type: String,
			default: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
		},
		previewTime: {
			type: String,
			default: '05:20'
		},
		category: {
			type: String,
			default: '商业实战 / 进阶课程'
		},
		title: {
			type: String,
			default: '未来品牌视觉增长实战课'
		},
		subtitle: {
			type: String,
			default: ''
		}
	},
	methods: {
		handlePlay() {
			this.$emit('play');
		}
	}
}
</script>

<style scoped>
.course-hero {
	margin-bottom: 32rpx;
}

.video-cover {
	width: 100%;
	height: 440rpx;
	border-radius: 48rpx;
	background: #121212;
	position: relative;
	overflow: hidden;
	margin-bottom: 40rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.4);
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.cover-img {
	width: 100%;
	height: 100%;
	opacity: 0.6;
}

.play-btn {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 120rpx;
	height: 120rpx;
	background: rgba(255, 255, 255, 0.1);
	backdrop-filter: blur(10px);
	border-radius: 50%;
	border: 2rpx solid rgba(255, 255, 255, 0.2);
	display: flex;
	align-items: center;
	justify-content: center;
}

.play-icon {
	color: #FFFFFF;
	font-size: 48rpx;
	margin-left: 8rpx;
}

.preview-tag {
	position: absolute;
	top: 32rpx;
	right: 32rpx;
	background: #F9C830;
	color: #121212;
	font-size: 22rpx;
	font-weight: 700;
	padding: 8rpx 20rpx;
	border-radius: 99rpx;
}

.course-tag {
	display: inline-block;
	background: rgba(255, 255, 255, 0.1);
	color: rgba(241, 241, 241, 0.8);
	font-size: 22rpx;
	font-weight: 600;
	padding: 8rpx 16rpx;
	border-radius: 12rpx;
	margin-bottom: 24rpx;
	border: 1px solid rgba(255, 255, 255, 0.1);
}

.course-title {
	font-size: 44rpx;
	font-weight: 800;
	line-height: 1.3;
	margin-bottom: 16rpx;
	color: #F1F1F1;
}

.course-subtitle {
	font-size: 28rpx;
	color: rgba(241, 241, 241, 0.6);
}
</style>
