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
			<promo-card :activity="activity" @show-poster="handleShowPoster" />
			<event-details :activity="activity" />
		</view>
		
		<view class="loading-state" v-if="loading">
			<text>加载中...</text>
		</view>
		
		<bottom-dock v-if="activity" :activity="activity" @register="showTicketSheet" />
		<ticket-sheet v-if="activity" :activity="activity" :visible="ticketSheetVisible" :referrer-id="referrerId" @close="hideTicketSheet" @success="fetchActivityDetail" />
		
		<!-- Poster Preview Modal -->
		<view class="poster-modal" v-if="posterVisible" @tap="closePoster" @touchmove.stop.prevent>
			<view class="poster-content" @tap.stop>
				<image class="poster-img" :src="posterPath" mode="aspectFit" @longpress="savePoster"></image>
				<view class="close-btn" @tap="closePoster">×</view>
				<button class="save-btn" @tap="savePoster">保存到相册</button>
			</view>
		</view>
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
			referrerId: null, // 转发者ID
			posterVisible: false,
			posterPath: ''
		};
	},
	async onLoad(options) {
		let activityId = options.id || options.activityId
		let referrerId = options.from_user || options.referrer
		
		// Handle Scan Code Scene (e.g. s=Ab12Cd)
		if (options.scene) {
			const scene = decodeURIComponent(options.scene)
			if (scene.startsWith('s=')) {
				const code = scene.substring(2)
				try {
					const appMain = uniCloud.importObject('app-main')
					const res = await appMain.resolveShareCode({ code })
					if (res.code === 0 && res.data) {
						activityId = res.data.activityId
						referrerId = res.data.referrerId
					}
				} catch (e) {
					console.error('Resolve scene error', e)
				}
			}
		}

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
	onShow() {
		// 返回页面时刷新，确保 VIP 状态更新后显示正确价格
		if (this.id) {
			this.fetchActivityDetail()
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
		},
		handleShowPoster(path) {
			this.posterPath = path
			this.posterVisible = true
		},
		closePoster() {
			this.posterVisible = false
		},
		savePoster() {
			if (!this.posterPath) return
			
			uni.saveImageToPhotosAlbum({
				filePath: this.posterPath,
				success: () => {
					uni.showToast({ title: '已保存到相册', icon: 'success' })
					this.posterVisible = false
				},
				fail: (err) => {
					console.error('Save failed:', err)
					if (err.errMsg && (err.errMsg.includes('auth denote') || err.errMsg.includes('authorize:fail'))) {
						uni.showModal({
							title: '权限提示',
							content: '需要保存图片到相册的权限，请去设置打开',
							confirmText: '去设置',
							success: (res) => {
								if (res.confirm) uni.openSetting()
							}
						})
					} else {
						uni.showToast({ title: '保存失败', icon: 'none' })
					}
				}
			})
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
		padding-bottom: calc(100rpx + env(safe-area-inset-bottom));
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
		bottom: 20%;
		right: -100rpx;
		animation: float 12s infinite ease-in-out;
	}

	@keyframes float {
		0%, 100% { transform: translateY(0); }
		50% { transform: translateY(-30rpx); }
	}

	.content-layer {
		position: relative;
		z-index: 10;
		padding: 0 32rpx;
		padding-top: 20rpx;
	}

	.loading-state {
		min-height: 60vh;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #666;
		font-size: 28rpx;
	}

	/* Poster Modal Styles */
	.poster-modal {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 10000;
		background: rgba(0, 0, 0, 0.85);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		animation: fadeIn 0.3s ease;
	}

	.poster-content {
		position: relative;
		width: 600rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.poster-img {
		width: 600rpx;
		height: 960rpx;
		border-radius: 24rpx;
		box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.5);
		margin-bottom: 40rpx;
	}

	.close-btn {
		position: absolute;
		top: -80rpx;
		right: 0;
		width: 64rpx;
		height: 64rpx;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
		font-size: 32rpx;
		backdrop-filter: blur(10px);
	}

	.save-btn {
		width: 320rpx;
		height: 88rpx;
		background: #CCFF00;
		color: #050505;
		border-radius: 44rpx;
		font-size: 30rpx;
		font-weight: 800;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4rpx 16rpx rgba(204, 255, 0, 0.3);
	}

	.save-btn:active {
		transform: scale(0.96);
		opacity: 0.9;
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}
</style>
