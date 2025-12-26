<template>
	<view class="eco-section">
		<view class="header">
			<view class="title">共建生态</view>
			<view class="subtitle">往期嘉宾、专家与合作企业</view>
		</view>

		<view class="inner-card">
			<view class="marquee-container">
				<view class="marquee-content">
					<!-- Repeat content to ensure smooth loop -->
					<view class="marquee-group">
						<view class="avatar-item" v-for="i in 8" :key="'a-'+i" @click="goToUserProfile">
							<view class="avatar-ring">
								<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="avatar-img" mode="aspectFill"></image>
							</view>
							<text class="role">Designer</text>
						</view>
					</view>
					<view class="marquee-group">
						<view class="avatar-item" v-for="i in 8" :key="'b-'+i" @click="goToUserProfile">
							<view class="avatar-ring">
								<image src="/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png" class="avatar-img" mode="aspectFill"></image>
							</view>
							<text class="role">Founder</text>
						</view>
					</view>
				</view>
				<view class="fade-left"></view>
				<view class="fade-right"></view>
			</view>

			<view class="marquee-container logo-marquee-container">
				<view class="marquee-content marquee-reverse">
					<!-- Repeat content for logos -->
					<view class="marquee-group">
						<view class="logo-item" v-for="i in 6" :key="'logo-a-'+i">
							<view class="logo-box">LOGO {{i}}</view>
						</view>
					</view>
					<view class="marquee-group">
						<view class="logo-item" v-for="i in 6" :key="'logo-b-'+i">
							<view class="logo-box">LOGO {{i}}</view>
						</view>
					</view>
				</view>
				<view class="fade-left"></view>
				<view class="fade-right"></view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightEcosystem',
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
	.eco-section {
		/* margin-top removed to match spacing of other sections */
	}

	.header {
		padding: 0 8px; /* Aligned with other section headers */
		margin-bottom: 8px;
	}

	.title {
		font-weight: 700;
		font-size: 16px;
		color: #F1F1F1;
	}

	.subtitle {
		font-size: 12px;
		color: #6b7280;
		margin-top: 4px;
	}

	.inner-card {
		background-color: #121212;
		border-radius: 32px;
		padding: 20px 0;
		position: relative;
		overflow: hidden;
	}

	.marquee-container {
		position: relative;
		display: flex;
		overflow-x: hidden;
		width: 100%;
        height: 90px; /* Reduced height */
	}

	.marquee-content {
		display: flex;
        /* Simple CSS animation for marquee */
        animation: marquee 25s linear infinite;
	}
    
    .marquee-group {
        display: flex;
        flex-shrink: 0;
    }

	.avatar-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		margin-right: 16px; 
		width: 60px;
	}

	.avatar-ring {
		width: 56px;
		height: 56px;
		border-radius: 50%;
		padding: 2px;
		background: linear-gradient(to top right, #CCFF00, #B547FF);
	}

	.avatar-img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border: 2px solid #121212;
		background-color: #ddd;
	}

	.role {
		font-size: 10px;
		color: #9ca3af;
	}

	.fade-left {
		position: absolute;
		top: 0;
		left: 0;
		height: 100%;
		width: 48px;
		background: linear-gradient(to right, #121212, transparent);
		z-index: 10;
	}

	.fade-right {
		position: absolute;
		top: 0;
		right: 0;
		height: 100%;
		width: 48px;
		background: linear-gradient(to left, #121212, transparent);
		z-index: 10;
	}

	.logo-marquee-container {
		margin-top: 12px;
		height: 48px;
		width: 100%;
	}
	
	.logo-item {
		margin-right: 16px;
		display: flex;
		align-items: center;
	}

	.logo-box {
		height: 32px;
		padding: 0 16px;
		background-color: rgba(255, 255, 255, 0.1);
		border-radius: 999px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 10px;
		color: #F1F1F1;
		white-space: nowrap;
	}
	
	.marquee-reverse {
		animation-direction: reverse;
	}

	@keyframes marquee {
		0% { transform: translateX(0); }
		100% { transform: translateX(-50%); } /* Move by 50% assuming 2 groups */
	}
</style>
