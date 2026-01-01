<template>
	<view class="page-wrapper">
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
			<view class="bg-orb bg-orb-3"></view>
		</view>
		
		<!-- Hero 头部 -->
		<event-hero :activity="activity" />
		
		<!-- 内容层 -->
		<view class="content-layer">
			<!-- 活动信息卡片 -->
			<event-info :activity="activity" />
			
			<!-- 嘉宾卡片 -->
			<night-past-guests :guests="activity && activity.speaker_details ? activity.speaker_details : []" :loading="loading" />
			
			<!-- 照片回顾 -->
			<photo-review 
				:photos="photos"
				:totalCount="124"
				@view-all="onViewAllPhotos"
				@photo-tap="onPhotoTap"
			/>
			
			<!-- 成果与评价 -->
			<comments-section 
				:satisfaction="98"
				:outcomes="outcomes"
				:comments="comments"
				@write-review="onWriteReview"
			/>
			
			<!-- 报名情况 -->
			<registration-stats />
			
			<!-- 活动详情 -->
			<event-details />
		</view>
		
		<!-- 底部悬浮栏 (已结束状态) -->
		<view class="bottom-dock">
			<view class="dock-info">
				<text class="dock-price">活动已结束</text>
				<text class="dock-desc">分享你的参会体验</text>
			</view>
			<button class="btn-main" @tap="onWriteReview">
				<text class="btn-icon">✏️</text>
				发表评价
			</button>
		</view>
		
		<!-- 评价弹窗 -->
		<review-modal 
			:visible="showReviewModal"
			@close="closeReviewModal"
			@submit="handleReviewSubmit"
		/>
	</view>
</template>

<script>
import EventHero from '@/components/event-detail/event-hero.vue'
import EventInfo from '@/components/event-detail/event-info.vue'
import NightPastGuests from '@/components/night/night-past-guests.vue'
import RegistrationStats from '@/components/event-detail/registration-stats.vue'
import EventDetails from '@/components/event-detail/event-details.vue'
import PhotoReview from '@/components/event-review/photo-review.vue'
import CommentsSection from '@/components/event-review/comments-section.vue'
import ReviewModal from '@/components/event-review/review-modal.vue'

export default {
	components: {
		EventHero,
		EventInfo,
		NightPastGuests,
		RegistrationStats,
		EventDetails,
		PhotoReview,
		CommentsSection,
		ReviewModal
	},
	data() {
		return {
			activity: null,
			showReviewModal: false,
			loading: true,
			photos: [], // Will be empty until we implement real photos
			outcomes: {
				partnerships: 36,
				connections: 150,
				rating: 4.9
			},
			comments: [
				{
					name: 'Alex.Z (产品总监)',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
					rating: 5,
					text: '氛围太棒了！特别是晚上的电音派对,认识了很多有趣的主理人,已经约了下周聊合作。'
				},
				{
					name: 'Sarah 独立设计',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
					rating: 4,
				text: '干货满满,嘉宾分享的内容很落地。希望下次不仅有茶歇,还能有正餐哈哈~'
				}
			]
		}
	},
	onLoad(options) {
		if (options.id) {
			this.fetchActivityDetail(options.id)
		}
	},
	methods: {
		async fetchActivityDetail(id) {
			this.loading = true
			try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.getActivityDetail({ id })
				if (res.code === 0) {
					this.activity = res.data
					// If activity has gallery photos, map them here
					// this.photos = this.activity.gallery || [] 
				} else {
					uni.showToast({ title: '加载失败', icon: 'none' })
				}
			} catch (e) {
				console.error(e)
			} finally {
				this.loading = false
			}
		},
		onBack() {
			uni.navigateBack()
		},
		onShare() {
			uni.showToast({
				title: '分享功能',
				icon: 'none'
			})
		},
		onViewAllPhotos() {
			uni.showToast({
				title: '查看全部照片',
				icon: 'none'
			})
		},
		onPhotoTap(index) {
			console.log('点击照片', index)
			// 可以实现图片预览功能
		},
		onWriteReview(rating) {
			this.showReviewModal = true
		},
		closeReviewModal() {
			this.showReviewModal = false
		},
		handleReviewSubmit(data) {
			console.log('评价提交成功', data)
			uni.showToast({
				title: '感谢您的评价！',
				icon: 'success'
			})
			this.showReviewModal = false
			// TODO: 发送评价数据到后端
		}
	}
}
</script>

<style scoped>
.page-wrapper {
	min-height: 100vh;
	background: #050505;
	padding-bottom: 240rpx;
	position: relative;
}

.fixed-bg {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 0;
	pointer-events: none;
	overflow: hidden;
}

.bg-orb {
	position: absolute;
	width: 600rpx;
	height: 600rpx;
	border-radius: 50%;
	filter: blur(150rpx);
	opacity: 0.15;
}

.bg-orb-1 {
	background: #D4FF00;
	top: 10%;
	right: -250rpx;
	animation: float 18s infinite ease-in-out;
}

.bg-orb-2 {
	background: #3A41C6;
	top: 50%;
	left: -300rpx;
	animation: float 25s infinite ease-in-out reverse;
}

.bg-orb-3 {
	background: #D4FF00;
	bottom: 5%;
	right: -200rpx;
	opacity: 0.12;
	animation: float 20s infinite ease-in-out;
}

@keyframes float {
	0%, 100% { transform: translate(0, 0); }
	50% { transform: translate(60rpx, -40rpx); }
}

.content-layer {
	margin-top: -160rpx;
	padding: 0 32rpx;
	position: relative;
	z-index: 5;
}

.bottom-dock {
	position: fixed;
	bottom: 48rpx;
	left: 32rpx;
	right: 32rpx;
	background: rgba(18, 18, 18, 0.85);
	backdrop-filter: blur(40rpx);
	padding: 16rpx 16rpx 16rpx 40rpx;
	border-radius: 198rpx;
	box-shadow: 0 20rpx 80rpx rgba(0, 0, 0, 0.3);
	display: flex;
	justify-content: space-between;
	align-items: center;
	z-index: 100;
	border: 1px solid rgba(255, 255, 255, 0.08);
}

.dock-info {
	display: flex;
	flex-direction: column;
}

.dock-price {
	color: #6C5DD3;
	font-weight: 800;
	font-size: 32rpx;
}

.dock-desc {
	color: #6B7280;
	font-size: 20rpx;
}

.btn-main {
	background: #1F2937;
	color: #C4F82B;
	border: none;
	padding: 6rpx 56rpx;
	border-radius: 198rpx;
	font-size: 28rpx;
	font-weight: 700;
	box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.2);
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-right: 8rpx;
}

.btn-main::after {
	border: none;
}

.btn-icon {
	font-size: 32rpx;
}
</style>
