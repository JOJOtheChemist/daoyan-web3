<template>
	<view class="comments-card" v-if="(comments && comments.length > 0) || (outcomes && outcomes.partnerships)">
		<view class="card-head">
			<view class="head-title">🏆 成果 & 评价</view>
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
				<text class="c-text">{{ comment.text }}</text>
			</view>
		</view>
		<view class="empty-comments" v-else-if="outcomes && outcomes.partnerships">
			<text>暂无评价信息</text>
		</view>
		
		<!-- 评价引导 -->
		<view class="feedback-cta">
			<text class="cta-text">本次体验如何？打个分吧 👇</text>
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
				<text class="btn-icon">✏️</text>
				写评价，赢积分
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
		}
	}
}
</script>

<style scoped>
.comments-card {
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 48rpx 40rpx 80rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
	position: relative;
}

.comments-card::after {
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

.outcome-row {
	display: flex;
	gap: 20rpx;
	margin-bottom: 40rpx;
	background: #F9FAFB;
	padding: 24rpx;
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
	border-left: 2rpx solid #E5E7EB;
	border-right: 2rpx solid #E5E7EB;
}

.o-num {
	font-size: 36rpx;
	font-weight: 900;
	color: #6C5DD3;
	line-height: 1.2;
}

.o-label {
	font-size: 20rpx;
	color: #6B7280;
	margin-top: 8rpx;
}

.comment-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
	margin-bottom: 40rpx;
}

.comment-box {
	border-bottom: 2rpx dashed #E5E7EB;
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
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	background: #eee;
}

.c-name {
	font-size: 24rpx;
	font-weight: 700;
}

.c-stars {
	color: #F59E0B;
	font-size: 20rpx;
	letter-spacing: -2rpx;
}

.c-text {
	font-size: 24rpx;
	color: #4B5563;
	line-height: 1.5;
}

.feedback-cta {
	background: linear-gradient(135deg, #F5F3FF 0%, #FFFFFF 100%);
	border: 2rpx solid rgba(108, 93, 211, 0.2);
	border-radius: 32rpx;
	padding: 32rpx;
	text-align: center;
}

.cta-text {
	font-size: 24rpx;
	font-weight: 700;
	margin-bottom: 20rpx;
	color: #1F2937;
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
	color: #E5E7EB;
	transition: color 0.2s;
}

.si-star.active {
	color: #F59E0B;
}

.write-btn {
	width: 100%;
	background: #1F2937;
	color: #C4F82B;
	border: none;
	padding: 10rpx 0;
	border-radius: 20rpx;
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

.btn-icon {
	font-size: 28rpx;
}
</style>
