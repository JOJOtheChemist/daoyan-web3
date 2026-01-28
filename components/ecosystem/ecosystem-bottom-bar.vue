<template>
	<view class="bottom-bar-container">
		<view class="glass-bar">
			<!-- Home -->
			<view class="nav-item" :class="{ active: activeTab === 0 }" @click="goToHome">
				<view class="icon-box">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
						<polyline points="9 22 9 12 15 12 15 22"></polyline>
					</svg>
				</view>
				<text class="nav-text">首页</text>
			</view>
			
			<!-- Activities -->
			<view class="nav-item" :class="{ active: activeTab === 1 }" @click="goToActivity">
				<view class="icon-box">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
						<line x1="16" y1="2" x2="16" y2="6"></line>
						<line x1="8" y1="2" x2="8" y2="6"></line>
						<line x1="3" y1="10" x2="21" y2="10"></line>
					</svg>
				</view>
				<text class="nav-text">活动</text>
			</view>
			
			<!-- Community/Planet -->
			<view class="nav-item" :class="{ active: activeTab === 2 }" @click="goToDashboard">
				<view class="icon-box">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<circle cx="12" cy="12" r="10"></circle>
						<line x1="2" y1="12" x2="22" y2="12"></line>
						<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
					</svg>
				</view>
				<text class="nav-text">星球</text>
			</view>

			<!-- Profile -->
			<view class="nav-item relative" :class="{ active: activeTab === 3 }" @click="goToProfile">
				<view class="icon-box">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
						<circle cx="12" cy="7" r="4"></circle>
					</svg>
				</view>
				<text class="nav-text">我的</text>
				<view class="notification-dot"></view>
			</view>

			<!-- Points / Share -->
			<view class="nav-item points-item" @click="handleShare">
				<view class="points-badge highlight">
					<text class="pts-val">{{ formattedPoints }} 积分</text>
				</view>
			</view>
		</view>

		<InviteShareSheet ref="shareSheet" />
	</view>
</template>

<script>
	import { loadProfileFromCache } from '@/utils/profileHelpers.js'
	import InviteShareSheet from '@/components/profile/InviteShareSheet.vue'

	export default {
		name: 'EcosystemBottomBar',
		components: {
			InviteShareSheet
		},
		props: {
			activeTab: {
				type: Number,
				default: 0
			}
		},
		data() {
			return {
				points: 0
			}
		},
		computed: {
			formattedPoints() {
				if (this.points >= 1000) {
					return (this.points / 1000).toFixed(1) + 'k'
				}
				return this.points
			}
		},
		mounted() {
			this.loadPoints()
			uni.$on('USER_INFO_UPDATED', this.handleUserInfoUpdate)
		},
		destroyed() {
			uni.$off('USER_INFO_UPDATED', this.handleUserInfoUpdate)
		},
		methods: {
			loadPoints() {
				const userInfo = loadProfileFromCache()
				if (userInfo && userInfo.score !== undefined) {
					this.points = userInfo.score
				}
			},
			handleUserInfoUpdate(userInfo) {
				if (userInfo && userInfo.score !== undefined) {
					this.points = userInfo.score
				}
			},
			goToHome() {
				uni.switchTab({
					url: '/pages/ecosystem-party/index'
				})
			},
			goToActivity() {
				uni.switchTab({
					url: '/pages/activity/activity'
				})
			},
			goToDashboard() {
				uni.switchTab({
					url: '/pages/index/index'
				})
			},
			goToProfile() {
				uni.switchTab({
					url: '/pages/profile/profile'
				})
			},
			handleShare() {
				this.$refs.shareSheet.open()
			}
		}
	}
</script>

<style scoped>
	.bottom-bar-container {
		position: fixed;
		bottom: 24px;
		left: 0;
		right: 0;
		display: flex;
		justify-content: center;
		z-index: 1000;
	}

	.glass-bar {
		background: rgba(10, 10, 10, 0.85);
		backdrop-filter: blur(25px);
		border-radius: 40px;
		padding: 8px 10px;
		display: flex;
		align-items: center;
		gap: 6px;
		border: 1px solid rgba(255, 255, 255, 0.1);
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
	}

	.nav-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 6px 12px;
		gap: 4px;
		color: #525252;
		transition: all 0.3s ease;
	}
    
    .icon-box {
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s ease;
    }
    
	.nav-text {
		font-size: 12px;
		font-weight: 700;
	}

    .nav-item.active {
        color: #F9C830;
    }
    
    .nav-item.active .icon-box {
        transform: translateY(-2px);
        filter: drop-shadow(0 0 5px rgba(204, 255, 0, 0.5));
    }

	.points-item {
		padding: 4px 12px;
	}

	.points-badge {
		background: rgba(255, 255, 255, 0.05);
		color: #94a3b8;
		padding: 4px 10px;
		border-radius: 999px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid rgba(255, 255, 255, 0.1);
	}

    .points-badge.highlight {
        background: rgba(204, 255, 0, 0.1);
        border: 1px solid rgba(204, 255, 0, 0.3);
        color: #F9C830;
        box-shadow: 0 0 15px rgba(204, 255, 0, 0.1);
    }

	.pts-val {
		font-size: 11px;
		font-weight: 700;
	}

	.notification-dot {
		position: absolute;
		top: 6px;
		right: 14px;
		width: 8px;
		height: 8px;
		background-color: #B547FF;
		border-radius: 50%;
		border: 1.5px solid #0a0a0a;
	}
    
    .relative { position: relative; }
</style>
