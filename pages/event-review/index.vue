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
			<ecosystem-past-guests :guests="activity && activity.speaker_details ? activity.speaker_details : []" :loading="loading" />
			
			<!-- 照片回顾 -->
			<photo-review 
				v-if="photos && photos.length > 0"
				:photos="photos"
				:totalCount="photos.length"
				@view-all="onViewAllPhotos"
				@photo-tap="onPhotoTap"
			/>
			
			<!-- 成果与评价 -->
			<comments-section 
				:satisfaction="activity ? activity.satisfaction : 0"
				:outcomes="outcomes"
				:comments="comments"
				@write-review="onWriteReview"
			/>
			
			<!-- 报名情况 -->
			<registration-stats v-if="activity" :activity="activity" />
			
			<!-- 活动详情 -->
			<event-details v-if="activity" :activity="activity" />
		</view>
		
		<!-- 底部悬浮栏 (已结束状态) -->
		<view class="bottom-dock">
			<view class="dock-info">
				<text class="dock-price">活动已结束</text>
				<text class="dock-desc">分享你的参会体验</text>
			</view>
			<button class="btn-main" @tap="onWriteReview">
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
import EcosystemPastGuests from '@/components/ecosystem/ecosystem-past-guests.vue'
import RegistrationStats from '@/components/event-detail/registration-stats.vue'
import EventDetails from '@/components/event-detail/event-details.vue'
import PhotoReview from '@/components/event-review/photo-review.vue'
import CommentsSection from '@/components/event-review/comments-section.vue'
import ReviewModal from '@/components/event-review/review-modal.vue'

export default {
	components: {
		EventHero,
		EventInfo,
		EcosystemPastGuests,
		RegistrationStats,
		EventDetails,
		PhotoReview,
		CommentsSection,
		ReviewModal
	},
	data() {
		return {
			activityId: null,
			activity: null,
			showReviewModal: false,
			loading: true,
			photos: [], // Will be empty until we implement real photos
			outcomes: null,
			comments: []
		}
	},
	onLoad(options) {
		if (options.id) {
			this.activityId = options.id
			this.fetchActivityDetail(options.id)
			this.loadReviews(options.id)
		} else {
			uni.showToast({
				title: '活动ID不存在',
				icon: 'none'
			})
			setTimeout(() => uni.navigateBack(), 1500)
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
		handleReviewSubmit: async function(data) {
			try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.submitReview({
					activity_id: this.activityId,
					rating: data.rating,
					review_text: data.text,
					tags: data.tags,
					images: data.images,
					_token: uni.getStorageSync('uni_id_token')
				})
				
				if (res.code === 0) {
					uni.showToast({
						title: `发表成功 +${res.data.points_earned}积分`,
						icon: 'success'
					})
					this.showReviewModal = false
					// 刷新评价列表
					await this.loadReviews(this.activityId)
				} else {
					uni.showToast({
						title: res.message || '评价失败',
						icon: 'none'
					})
				}
			} catch (error) {
				console.error('提交评价失败:', error)
				uni.showToast({
					title: '系统错误',
					icon: 'none'
				})
			}
		},
		async loadReviews(activityId) {
		try {
			const appMain = uniCloud.importObject('app-main')
			const res = await appMain.getReviews({ 
				activity_id: activityId,
				page: 1,
				page_size: 10
			})
			
			if (res.code === 0 && res.data.reviews) {
				// 转换为前端需要的格式
				this.comments = res.data.reviews.map(review => {
					// 处理头像URL - 兼容多种格式
					let avatarUrl = '/static/default-avatar.png'
					if (review.user_info) {
						if (typeof review.user_info.avatar_file === 'string') {
							// avatar_file 直接是字符串URL
							avatarUrl = review.user_info.avatar_file
						} else if (review.user_info.avatar_file && review.user_info.avatar_file.url) {
							// avatar_file 是对象,有url属性
							avatarUrl = review.user_info.avatar_file.url
						} else if (review.user_info.avatar) {
							// 备用字段 avatar
							avatarUrl = review.user_info.avatar
						}
					}
					
					return {
						name: review.guest_info ? review.guest_info.name : (review.user_info?.nickname || '匿名用户'),
						avatar: avatarUrl,
						rating: review.rating,
						text: review.review_text,
						images: (review.images || []).filter(img => {
							return img && typeof img === 'string' && 
								img.trim() !== '' && 
								img !== 'undefined' && 
								img !== 'null' && 
								img !== '[object Object]';
						})
					}
				})
			} else {
				this.comments = []
			}
		} catch (error) {
			console.error('加载评价失败:', error)
			this.comments = []
			// 不再显示错误提示，静默失败
		}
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
	background: #F9C830;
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
	background: #F9C830;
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
	margin-top: 0;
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
