<template>
	<view class="page-container">
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
		</view>
		
		<event-hero :activity="activity" />
		
		<view class="content-layer" v-if="activity">
			<event-info :activity="activity" />
			<speaker-scroll :activity="activity" />
			<registration-stats :activity="activity" />
			<promo-card :activity="activity" />
			<event-details :activity="activity" />
		</view>
		
		<view class="loading-state" v-if="loading">
			<text>加载中...</text>
		</view>
		
		<bottom-dock v-if="activity" :activity="activity" @register="showTicketSheet" />
		<ticket-sheet v-if="activity" :activity="activity" :visible="ticketSheetVisible" :referrer-id="referrerId" @close="hideTicketSheet" />
	</view>
</template>

<script>
import EventHero from '@/components/event-detail/event-hero.vue'
import EventInfo from '@/components/event-detail/event-info.vue'
import SpeakerScroll from '@/components/event-detail/speaker-scroll.vue'
import RegistrationStats from '@/components/event-detail/registration-stats.vue'
import PromoCard from '@/components/event-detail/promo-card.vue'
import EventDetails from '@/components/event-detail/event-details.vue'
import BottomDock from '@/components/event-detail/bottom-dock.vue'
import TicketSheet from '@/components/event-detail/ticket-sheet.vue'
import { recordActivityView, generateShareConfig, parseReferrer } from '@/composables/useShareTracking.js'

export default {
	components: {
		'event-hero': EventHero,
		'event-info': EventInfo,
		'speaker-scroll': SpeakerScroll,
		'registration-stats': RegistrationStats,
		'promo-card': PromoCard,
		'event-details': EventDetails,
		'bottom-dock': BottomDock,
		'ticket-sheet': TicketSheet
	},
	data() {
		return {
			id: '',
			activity: null,
			loading: true,
			ticketSheetVisible: false,
			referrerId: null  // 转发者ID
		};
	},
	onLoad(options) {
		// 解析转发者信息
		const { activityId, referrerId } = parseReferrer(options)
		
		if (activityId) {
			this.id = activityId
			this.referrerId = referrerId
			
			// 获取活动详情
			this.fetchActivityDetail()
			
			// 记录浏览（包括转发浏览）
			this.recordView()
		} else {
			uni.showToast({
				title: '活动ID不存在',
				icon: 'none'
			});
			setTimeout(() => uni.navigateBack(), 1500);
		}
	},
	// 分享给好友
	onShareAppMessage(res) {
		console.log('[分享] 触发来源:', res ? res.from : 'menu')
		
		const userId = uni.getStorageSync('user_id') || uni.getStorageSync('uni_id_token_payload')?.uid || ''
		
		let imageUrl = ''
		
		// Priority 1: First image in album (Banner)
		if (this.activity?.images && Array.isArray(this.activity.images) && this.activity.images.length > 0) {
			imageUrl = this.activity.images[0]
			console.log('[分享] 使用相册第一张图:', imageUrl)
		}
		
		// Priority 2: Cover Image
		if (!imageUrl && this.activity?.cover_image) {
			imageUrl = this.activity.cover_image
			console.log('[分享] 使用封面图:', imageUrl)
		}
		
		// If still empty, logs will show
		if (!imageUrl) {
			console.log('[分享] 未找到图片，将使用默认截图')
		}
		
		const shareConfig = generateShareConfig(
			this.id,
			this.activity?.title,
			userId,
			imageUrl
		)
		
		console.log('[分享] 最终配置:', JSON.stringify(shareConfig.shareAppMessage))
		return shareConfig.shareAppMessage
	},
	// 分享到朋友圈
	onShareTimeline() {
		const userId = uni.getStorageSync('user_id') || uni.getStorageSync('uni_id_token_payload')?.uid || ''
		
		if (!userId) {
			return {
				title: this.activity?.title || '精彩活动，邀你参与！',
				query: `id=${this.id}`
			}
		}
		
		let imageUrl = ''
		if (this.activity?.images && this.activity.images.length > 0 && this.activity.images[0]) {
			imageUrl = this.activity.images[0]
		}
		if (!imageUrl && this.activity?.cover_image) {
			imageUrl = this.activity.cover_image
		}
		
		const shareConfig = generateShareConfig(
			this.id,
			this.activity?.title,
			userId,
			imageUrl
		)
		
		console.log('[分享] 生成朋友圈分享配置:', shareConfig.shareTimeline)
		return shareConfig.shareTimeline
	},
	methods: {
		async fetchActivityDetail() {
			this.loading = true;
			try {
				const appMain = uniCloud.importObject('app-main');
				const res = await appMain.getActivityDetail({ id: this.id });
				if (res.code === 0) {
					this.activity = res.data;
				} else {
					uni.showToast({
						title: res.message || '加载详情失败',
						icon: 'none'
					});
				}
			} catch (e) {
				console.error('Fetch activity detail error:', e);
				uni.showToast({
					title: '网络错误',
					icon: 'none'
				});
			} finally {
				this.loading = false;
			}
		},
		async recordView() {
			// 记录活动浏览（如果有转发者ID，则记录为转发浏览）
			await recordActivityView(this.id, this.referrerId)
		},
		showTicketSheet() {
			if (!uni.getStorageSync('uni_id_token')) {
				uni.showModal({
					title: '提示',
					content: '报名活动需要先登录',
					confirmText: '去登录',
					success: (res) => {
						if (res.confirm) {
							uni.navigateTo({
								url: '/pages/login-entry/index'
							})
						}
					}
				})
				return
			}
			this.ticketSheetVisible = true;
		},
		hideTicketSheet() {
			this.ticketSheetVisible = false;
		}
	}
}
</script>

<style>
	page {
		background-color: #050505;
	}
</style>

<style scoped>
.page-container {
	min-height: 100vh;
	padding-bottom: 240rpx;
	color: #F1F1F1;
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
	width: 500rpx;
	height: 500rpx;
	border-radius: 50%;
	filter: blur(150rpx);
	opacity: 0.15;
}

.bg-orb-1 {
	background: #CCFF00;
	bottom: 20%;
	right: -100rpx;
	animation: float 12s infinite ease-in-out;
}

.bg-orb-2 {
	background: #3A41C6;
	bottom: -100rpx;
	left: -200rpx;
	animation: float 15s infinite ease-in-out reverse;
}

@keyframes float {
	0%, 100% { transform: translate(0, 0); }
	50% { transform: translate(50rpx, -80rpx); }
}

.content-layer {
	margin-top: 0;
	padding: 0 32rpx;
	position: relative;
	z-index: 5;
}
</style>
