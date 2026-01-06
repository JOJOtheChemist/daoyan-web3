<template>
	<view class="comments-card">
		<view class="card-head">
			<view class="head-title">成果与评价</view>
			<text class="head-link" v-if="satisfaction">满意度 {{ satisfaction }}%</text>
		</view>
		
		<!-- 成果数据 -->
		<view class="outcome-row" v-if="outcomes && outcomes.partnerships">
			<view class="o-item">
				<text class="o-num">{{ outcomes.partnerships }}</text>
				<text class="o-label">达成合作意向</text>
			</view>
			<view class="o-item divider">
				<text class="o-num">{{ outcomes.connections }}+</text>
				<text class="o-label">建立新连接</text>
			</view>
			<view class="o-item">
				<text class="o-num">{{ outcomes.rating }}</text>
				<text class="o-label">活动评分</text>
			</view>
		</view>
		
		<!-- 评论列表 -->
		<view class="comment-list" v-if="comments && comments.length > 0">
			<view class="comment-box" v-for="(comment, index) in comments" :key="index">
				<view class="c-user">
					<view class="c-info">
						<image :src="comment.avatar" class="c-avatar" />
						<text class="c-name">{{ comment.name }}</text>
					</view>
					<text class="c-stars">{{ renderStars(comment.rating) }}</text>
				</view>
				<text class="c-text" v-if="comment.text">{{ comment.text }}</text>
				<!-- 评价图片 -->
				<view class="c-images" v-if="comment.images && comment.images.length > 0">
					<image 
						v-for="(img, imgIdx) in comment.images" 
						:key="imgIdx"
						:src="img" 
						class="c-image"
						mode="aspectFill"
						@tap="previewImage(comment.images, imgIdx)"
					/>
				</view>
			</view>
		</view>
		
		<!-- 暂无评价 -->
		<view class="empty-comments" v-else>
			<text class="empty-icon">💭</text>
			<text class="empty-text">暂无评价</text>
			<text class="empty-hint">快来发表第一条评价吧</text>
		</view>
		
		<!-- 评价引导 -->
		<view class="feedback-cta">
			<text class="cta-text">本次体验如何?打个分吧</text>
			<view class="star-input">
				<text 
					v-for="star in 5" 
					:key="star" 
					class="si-star"
					:class="{ active: star <= tempRating }"
					@tap="onStarTap(star)"
				>★</text>
			</view>
			<button class="write-btn" @tap="onWriteReview">
				写评价,赢积分
			</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'CommentsSection',
	props: {
		satisfaction: {
			type: Number,
			default: 0
		},
		outcomes: {
			type: Object,
			default: () => null
		},
		comments: {
			type: Array,
			default: () => []
		}
	},
	data() {
		return {
			tempRating: 4
		}
	},
	methods: {
		renderStars(rating) {
			const full = '★'.repeat(rating);
			const empty = '☆'.repeat(5 - rating);
			return full + empty;
		},
		onStarTap(star) {
			this.tempRating = star;
		},
		onWriteReview() {
			this.$emit('write-review', this.tempRating);
		},
		previewImage(images, current) {
			uni.previewImage({
				urls: images,
				current: current
			})
		}
	}
}
</script>

<style scoped>
.comments-card {
	background: rgba(255, 255, 255, 0.03);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 48rpx;
	padding: 32rpx 40rpx;
	margin: 24rpx 0;
}

.card-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.head-title {
	font-size: 32rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	gap: 16rpx;
	color: #F1F1F1;
}

.head-title::before {
	content: '';
	width: 8rpx;
	height: 32rpx;
	background: #CCFF00;
	border-radius: 4rpx;
}

.head-link {
	font-size: 24rpx;
	color: #CCFF00;
	font-weight: 600;
}

.outcome-row {
	display: flex;
	gap: 20rpx;
	margin-bottom: 28rpx;
	background: rgba(255, 255, 255, 0.05);
	padding: 20rpx;
	border-radius: 32rpx;
}

.o-item {
	flex: 1;
	text-align: center;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.divider {
	border-left: 2rpx solid rgba(255, 255, 255, 0.1);
	border-right: 2rpx solid rgba(255, 255, 255, 0.1);
}

.o-num {
	font-size: 36rpx;
	font-weight: 900;
	color: #CCFF00;
	line-height: 1.2;
}

.o-label {
	font-size: 20rpx;
	color: #94a3b8;
	margin-top: 8rpx;
}

.comment-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
	margin-bottom: 28rpx;
}

.comment-box {
	border-bottom: 2rpx dashed rgba(255, 255, 255, 0.1);
	padding-bottom: 24rpx;
}

.comment-box:last-child {
	border: none;
	padding-bottom: 0;
}

.c-user {
	display: flex;
	justify-content: space-between;
	margin-bottom: 12rpx;
}

.c-info {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.c-avatar {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.1);
	border: 2rpx solid rgba(255, 255, 255, 0.1);
}

.c-name {
	font-size: 26rpx;
	font-weight: 700;
	color: #F1F1F1;
}

.c-stars {
	color: #CCFF00;
	font-size: 20rpx;
	letter-spacing: -2rpx;
}

.c-text {
	font-size: 26rpx;
	color: #CBD5E1;
	line-height: 1.6;
	margin-bottom: 12rpx;
}

.c-images {
	display: flex;
	gap: 12rpx;
	flex-wrap: wrap;
}

.c-image {
	width: 160rpx;
	height: 160rpx;
	border-radius: 16rpx;
	background: rgba(255, 255, 255, 0.05);
	border: 1px solid rgba(255, 255, 255, 0.1);
}

.empty-comments {
	text-align: center;
	padding: 20rpx 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
}

.empty-icon {
	font-size: 48rpx;
	opacity: 0.3;
}

.empty-text {
	font-size: 24rpx;
	color: #64748b;
	font-weight: 600;
}

.empty-hint {
	font-size: 22rpx;
	color: #475569;
}

.feedback-cta {
	background: rgba(204, 255, 0, 0.05);
	border: 2rpx solid rgba(204, 255, 0, 0.2);
	border-radius: 32rpx;
	padding: 24rpx;
	text-align: center;
}

.cta-text {
	font-size: 24rpx;
	font-weight: 700;
	margin-bottom: 20rpx;
	color: #CBD5E1;
	display: block;
}

.star-input {
	display: flex;
	justify-content: center;
	gap: 16rpx;
	margin-bottom: 24rpx;
}

.si-star {
	font-size: 40rpx;
	color: rgba(255, 255, 255, 0.2);
	transition: color 0.2s;
}

.si-star.active {
	color: #CCFF00;
}

.write-btn {
	width: 100%;
	background: #1F2937;
	color: #C4F82B;
	border: none;
	padding: 12rpx 0;
	border-radius: 24rpx;
	font-size: 26rpx;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 12rpx;
}

.write-btn::after {
	border: none;
}
</style>
