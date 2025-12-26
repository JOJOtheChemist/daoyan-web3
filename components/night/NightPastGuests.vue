<template>
	<view class="guests-section">
		<view class="header">
			<text class="title">往期重磅嘉宾</text>
		</view>

		<scroll-view class="guests-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<!-- Force Update Images -->
			<!-- Guest 1 -->
			<view class="guest-card" @click="goToUserProfile">
				<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="guest-img" mode="aspectFill"></image>
				<view class="gradient-overlay"></view>
				<view class="guest-info">
					<text class="guest-category text-neon">Visual Art</text>
					<text class="guest-name">Anna.Z</text>
				</view>
			</view>

			<!-- Guest 2 -->
			<view class="guest-card" @click="goToUserProfile">
				<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="guest-img" mode="aspectFill"></image>
				<view class="gradient-overlay"></view>
				<view class="guest-info">
					<text class="guest-category text-cyan">Web3</text>
					<text class="guest-name">David.L</text>
				</view>
			</view>

			<!-- Guest 3 -->
			<view class="guest-card" @click="goToUserProfile">
				<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="guest-img" mode="aspectFill"></image>
				<view class="gradient-overlay"></view>
				<view class="guest-info">
					<text class="guest-category text-hot">Music</text>
					<text class="guest-name">DJ Ray</text>
				</view>
			</view>
            
            <!-- Guest 4 -->
            <view class="guest-card" @click="goToUserProfile">
            	<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="guest-img" mode="aspectFill"></image>
            	<view class="gradient-overlay"></view>
            	<view class="guest-info">
            		<text class="guest-category text-neon">Design</text>
            		<text class="guest-name">Mike.C</text>
            	</view>
            </view>
            
            <view style="width: 16px; flex-shrink: 0;"></view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightPastGuests',
		methods: {
			goToUserProfile() {
				uni.navigateTo({
					url: '/pages/user-profile/user-profile'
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
		align-items: flex-end;
		margin-bottom: 8px; /* Reduced spacing */
		padding: 0 8px;
	}

	.title {
		font-weight: 700;
		font-size: 16px; /* Reduced from 18px */
		color: #F1F1F1;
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

	.guest-img {
		width: 100%;
		height: 100%;
        /* Full color as requested */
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
		margin-bottom: 2px;
	}

	.guest-name {
		font-size: 12px;
		font-weight: 700;
		color: white;
		line-height: 1.1;
	}

	.text-neon { color: #D4FF00; }
	.text-cyan { color: #00F0FF; } /* approximate tailwind cyan-400 */
	.text-hot { color: #FF2E93; }
</style>
