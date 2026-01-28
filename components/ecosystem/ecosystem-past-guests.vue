<template>
	<view class="guests-section">
		<view class="header">
			<text class="title">往期重磅嘉宾</text>
			<view class="view-more-btn" @click="goToGuestList" v-if="guests && guests.length > 0">
				<text class="view-more-text">全部 {{ guests.length }} 位</text>
				<text class="arrow">→</text>
			</view>
		</view>

		<scroll-view class="guests-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<!-- Skeleton State -->
			<template v-if="loading || guests.length === 0">
				<view v-for="i in 5" :key="'sk-'+i" class="guest-card skeleton">
					<view class="sk-avatar sk-bg"></view>
					<view class="guest-info">
						<view class="sk-cat sk-bg"></view>
						<view class="sk-name sk-bg"></view>
					</view>
				</view>
			</template>

			<!-- Guests from DB -->
			<template v-else>
				<view v-for="(item, index) in guests" :key="item._id || index" 
					class="guest-card" :class="'guest-bg-' + ((index % 4) + 1)" @click="goToUserProfile(index)">
					<image v-if="item.avatar" :src="item.avatar" class="guest-avatar" mode="aspectFill"></image>
					<view class="gradient-overlay"></view>
					<view class="guest-info">
						<text class="guest-category" :class="['text-neon', 'text-cyan', 'text-hot'][index % 3]">{{ item.title }}</text>
						<view class="id-tags-grid" v-if="item.identities && item.identities.length">
							<text v-for="(tag, tidx) in item.identities" :key="tidx" class="id-tag-mini">{{ tag }}</text>
						</view>
						<text class="guest-name">{{ item.name }}</text>
					</view>
				</view>
			</template>
            
            <view style="width: 16px; flex-shrink: 0;"></view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightPastGuests',
		props: {
			guests: {
				type: Array,
				default: () => []
			},
			loading: {
				type: Boolean,
				default: false
			}
		},
		methods: {
			goToUserProfile(index) {
				const item = this.guests[index]
				if (!item) return
				uni.navigateTo({
					url: `/pages/user-profile/user-profile?id=${item._id}`
				})
			},
			goToGuestList() {
				uni.switchTab({
					url: '/pages/index/index',
					success: () => {
						// Use event bus to switch to guest tab
						uni.$emit('switchPlanetTab', 2)
					}
				})
			}
		}
	}
</script>

<style scoped>
	.guests-section {
		/* margin-top: -30px; Removed to restore spacing between Hero and Guests */
	}

	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 8px; /* Reduced spacing */
		padding: 0 8px;
	}

	.title {
		font-weight: 700;
		font-size: 16px; /* Reduced from 18px */
		color: #F1F1F1;
	}

	.view-more-btn {
		display: flex;
		align-items: center;
		gap: 2px;
		opacity: 0.8;
	}

	.view-more-btn:active {
		opacity: 1;
		transform: scale(0.98);
	}

	.view-more-text {
		font-size: 12px;
		color: #F9C830;
		font-weight: 500;
	}

	.arrow {
		font-size: 11px;
		color: #F9C830;
		font-weight: 700;
		margin-left: 1px;
	}

	.subtitle {
		font-size: 12px;
		color: #9ca3af; /* gray-400 */
		margin-bottom: 2px;
	}

	.guests-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		height: 150px; /* Reduced height */
	}

	.guest-card {
		width: 100px; /* Small enough for 3 per row */
		height: 150px;
		border-radius: 16px; /* Smaller radius */
		overflow: hidden;
		position: relative;
		margin-right: 10px; /* Tighter gap */
		flex-shrink: 0;
		background-color: #1c1c1e;
	}

	.guest-avatar {
		width: 100%;
		height: 100%;
		position: absolute;
		top: 0;
		left: 0;
		z-index: 0;
	}

	.guest-bg-1 {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	}
	
	.guest-bg-2 {
		background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
	}
	
	.guest-bg-3 {
		background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
	}
	
	.guest-bg-4 {
		background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
	}

	.gradient-overlay {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: linear-gradient(to top, #000000, transparent, transparent);
	}

	.guest-info {
		position: absolute;
		bottom: 8px;
		left: 8px;
		display: flex;
		flex-direction: column;
	}

	.guest-category {
		font-size: 8px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		text-overflow: ellipsis;
		line-height: 1.3;
	}

	.id-tags-grid {
		margin-top: 4px;
		margin-bottom: 4px;
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		max-height: 28px; /* Limit to 2 lines */
		overflow: hidden;
	}

	.id-tag-mini {
		font-size: 7px;
		background: #F9C830;
		color: #000;
		padding: 0 4px;
		border-radius: 2px;
		font-weight: 800;
	}

	.guest-name {
		font-size: 11px;
		font-weight: 800;
		color: white;
		line-height: 1.1;
	}

	.text-neon { color: #F9C830; }
	.text-cyan { color: #00F0FF; } /* approximate tailwind cyan-400 */
	.text-hot { color: #FF2E93; }

	/* Skeleton Styles */
	.sk-bg {
		background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 37%, #1a1a1a 63%);
		background-size: 400% 100%;
		animation: skeleton-loading 1.4s ease infinite;
	}

	@keyframes skeleton-loading {
		0% { background-position: 100% 50%; }
		100% { background-position: 0 50%; }
	}

	.sk-avatar {
		width: 100%;
		height: 100%;
	}

	.sk-cat {
		height: 8px;
		width: 30px;
		border-radius: 2px;
		margin-bottom: 4px;
	}

	.sk-name {
		height: 12px;
		width: 50px;
		border-radius: 2px;
	}

	.guest-card.skeleton {
		background: #1a1a1a;
		border: 1px solid rgba(255, 255, 255, 0.02);
	}
</style>
