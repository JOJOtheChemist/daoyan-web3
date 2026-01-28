<template>
	<view class="float-container">
		<view class="glass-highlight">
			<text style="font-size: 20px;">🔥</text>
			<view class="text-col">
				<text class="label">我的积分</text>
				<text class="count">{{ points }}</text>
			</view>
			<view class="divider"></view>
			<text class="share-text" @tap="handleShare">分享赚分</text>
		</view>

		<InviteShareSheet ref="shareSheet" />
	</view>
</template>

<script>
	import { loadProfileFromCache, saveProfileToCache } from '@/utils/profileHelpers.js'
	import InviteShareSheet from '@/components/profile/InviteShareSheet.vue'

	export default {
		name: 'NightFloatPoints',
		components: {
			InviteShareSheet
		},
		data() {
			return {
				points: 0
			}
		},
		mounted() {
			this.loadPoints()
		},
		methods: {
			handleShare() {
				this.$refs.shareSheet.open()
			},
			getShareConfig() {
				if (this.$refs.shareSheet) {
					return this.$refs.shareSheet.getShareConfig()
				}
				return null
			},
			async loadPoints() {
				// 1. Try cache first
				const cached = loadProfileFromCache()
				if (cached && cached.score !== undefined) {
					this.points = cached.score
				}

				// 2. Refresh from cloud
				try {
					const token = uni.getStorageSync('uni_id_token')
					if (!token) return

					const userCenter = uniCloud.importObject('user-center')
					const res = await userCenter.getMyProfile()
					if (res.code === 0 && res.data) {
						if (res.data.score !== undefined) {
							this.points = res.data.score
							// Update cache if we have full profile, or just update score in cache?
							// saveProfileToCache expects full user object usually, let's be careful.
							// loadProfileFromCache returns the whole object.
							if (cached) {
								cached.score = res.data.score
								saveProfileToCache('userInfo', cached)
							} else {
								saveProfileToCache('userInfo', res.data)
							}
						}
					}
				} catch (e) {
					console.error('Failed to load points', e)
				}
			}
		}
	}
</script>

<style scoped>
	.float-container {
		position: fixed;
		right: 16px;
		bottom: 96px;
		z-index: 40;
		animation: float 6s ease-in-out infinite;
	}

	.glass-highlight {
		background: rgba(204, 255, 0, 0.1);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(204, 255, 0, 0.3);
		border-radius: 999px;
		padding: 12px 16px;
		display: flex;
		align-items: center;
		gap: 8px;
		box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
	}

	.text-col {
		display: flex;
		flex-direction: column;
		line-height: none;
	}

	.label {
		font-size: 10px;
		color: #F9C830;
		text-transform: uppercase;
		font-weight: 700;
		letter-spacing: 0.05em;
	}

	.count {
		font-weight: 700;
		font-size: 14px;
        color: #F1F1F1;
	}

	.divider {
		width: 1px;
		height: 24px;
		background-color: rgba(255, 255, 255, 0.2);
		margin: 0 4px;
	}

	.share-text {
		font-size: 10px;
		color: #9ca3af;
	}

	@keyframes float {
		0%, 100% { transform: translateY(0); }
		50% { transform: translateY(-10px); }
	}
</style>
