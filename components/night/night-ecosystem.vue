<template>
	<view class="eco-section">
		<view class="header">
		<view class="title">共建生态</view>
		<view class="subtitle">往期嘉宾、专家与合作企业</view>
	</view>

		<view class="inner-card">
			<view class="marquee-container">
				<view class="marquee-content" :class="{ 'no-animation': loading || experts.length === 0 }">
					<!-- Skeleton State -->
					<view v-if="loading || experts.length === 0" class="marquee-group">
						<view v-for="i in 8" :key="'sk-a-'+i" class="avatar-item skeleton">
							<view class="avatar-ring sk-bg"></view>
							<view class="sk-role sk-bg"></view>
						</view>
					</view>

					<!-- Repeat content to ensure smooth loop -->
					<template v-else>
						<view class="marquee-group">
							<view class="avatar-item" v-for="(item, index) in experts" :key="index" @click="goToUserProfile(index)">
								<view class="avatar-ring">
									<image v-if="item.avatar" :src="item.avatar" class="avatar-circle" mode="aspectFill"></image>
									<view v-else class="avatar-circle" :class="'avatar-color-' + ((index % 2) + 1)"></view>
								</view>
								<view class="expert-info">
									<text class="name">{{ item.name || 'Expert' }}</text>
									<text class="role">{{ item.title || 'Founder' }}</text>
								</view>
							</view>
						</view>
						<!-- Repeat content for smooth loop if enough items -->
						<view class="marquee-group" v-if="experts.length > 3">
							<view class="avatar-item" v-for="(item, index) in experts" :key="'d'+index" @click="goToUserProfile(index)">
								<view class="avatar-ring">
									<image v-if="item.avatar" :src="item.avatar" class="avatar-circle" mode="aspectFill"></image>
									<view v-else class="avatar-circle" :class="'avatar-color-' + ((index % 2) + 1)"></view>
								</view>
								<view class="expert-info">
									<text class="name">{{ item.name || 'Expert' }}</text>
									<text class="role">{{ item.title || 'Founder' }}</text>
								</view>
							</view>
						</view>
					</template>
				</view>
				<view class="fade-left"></view>
				<view class="fade-right"></view>
			</view>

			<!-- Logo Row 1 -->
			<view class="marquee-container logo-marquee-container">
				<view class="marquee-content marquee-reverse" :class="{ 'no-animation': loading || partnersRow1.length === 0 }">
					<!-- Skeleton State -->
					<view v-if="loading || partnersRow1.length === 0" class="marquee-group">
						<view v-for="i in 6" :key="'sk-l1-'+i" class="logo-item skeleton">
							<view class="logo-box sk-bg"></view>
						</view>
					</view>

					<!-- Repeat content for logos -->
					<template v-else>
						<view class="marquee-group">
							<view class="logo-item" v-for="(item, index) in partnersRow1" :key="item._id || index">
								<view class="logo-box" :class="{ 'has-img': !!item.logo }">
									<image v-if="item.logo" :src="item.logo" class="partner-logo" mode="aspectFit"></image>
									<text class="logo-text" v-else>{{ item.name }}</text>
								</view>
							</view>
						</view>
						<!-- Duplicate for smooth loop -->
						<view class="marquee-group" v-if="partnersRow1.length > 2">
							<view class="logo-item" v-for="(item, index) in partnersRow1" :key="'l1d'+index">
								<view class="logo-box" :class="{ 'has-img': !!item.logo }">
									<image v-if="item.logo" :src="item.logo" class="partner-logo" mode="aspectFit"></image>
									<text class="logo-text" v-else>{{ item.name }}</text>
								</view>
							</view>
						</view>
					</template>
				</view>
				<view class="fade-left"></view>
				<view class="fade-right"></view>
			</view>

			<!-- Logo Row 2 -->
			<view class="marquee-container logo-marquee-container mt-8">
				<view class="marquee-content" :class="{ 'no-animation': loading || partnersRow2.length === 0 }">
					<!-- Skeleton State -->
					<view v-if="loading || partnersRow2.length === 0" class="marquee-group">
						<view v-for="i in 6" :key="'sk-l2-'+i" class="logo-item skeleton">
							<view class="logo-box sk-bg"></view>
						</view>
					</view>

					<!-- Repeat content for logos -->
					<template v-else>
						<view class="marquee-group">
							<view class="logo-item" v-for="(item, index) in partnersRow2" :key="item._id || index">
								<view class="logo-box" :class="{ 'has-img': !!item.logo }">
									<image v-if="item.logo" :src="item.logo" class="partner-logo" mode="aspectFit"></image>
									<text class="logo-text" v-else>{{ item.name }}</text>
								</view>
							</view>
						</view>
						<!-- Duplicate for smooth loop -->
						<view class="marquee-group" v-if="partnersRow2.length > 2">
							<view class="logo-item" v-for="(item, index) in partnersRow2" :key="'l2d'+index">
								<view class="logo-box" :class="{ 'has-img': !!item.logo }">
									<image v-if="item.logo" :src="item.logo" class="partner-logo" mode="aspectFit"></image>
									<text class="logo-text" v-else>{{ item.name }}</text>
								</view>
							</view>
						</view>
					</template>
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
		props: {
			partners: {
				type: Array,
				default: () => []
			},
			experts: {
				type: Array,
				default: () => []
			},
			loading: {
				type: Boolean,
				default: false
			}
		},
		computed: {
			partnersRow1() {
				if (!this.partners || this.partners.length === 0) return []
				return this.partners.slice(0, Math.ceil(this.partners.length / 2))
			},
			partnersRow2() {
				if (!this.partners || this.partners.length === 0) return []
				return this.partners.slice(Math.ceil(this.partners.length / 2))
			}
		},
		methods: {
		goToUserProfile(index) {
			const item = this.experts[index]
			if (!item || !item._id) return
			uni.navigateTo({
				url: `/pages/user-profile/user-profile?id=${item._id}`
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
		padding: 0 8px;
		margin-bottom: 8px;
		display: flex;
		flex-direction: column;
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
        height: 100px; /* Slightly increased for name + title */
	}

	.marquee-content {
		display: flex;
        /* Simple CSS animation for marquee */
        animation: marquee 30s linear infinite;
	}
    
    .marquee-group {
        display: flex;
        flex-shrink: 0;
    }

	.avatar-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		margin-right: 12px; 
		width: 80px; /* Increased for text */
	}

	.avatar-ring {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		padding: 2px;
		background: linear-gradient(to top right, #CCFF00, #B547FF);
	}

	.avatar-circle {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		border: 2px solid #121212;
	}
	
	.avatar-color-1 {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	}
	
	.avatar-color-2 {
		background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
	}

	.expert-info {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
	}

	.name {
		font-size: 11px;
		font-weight: 700;
		color: #F1F1F1;
		white-space: nowrap;
	}

	.role {
		font-size: 9px;
		color: #999999;
		width: 100%;
		text-align: center;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		text-overflow: ellipsis;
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
	
	.mt-8 {
		margin-top: 8px;
	}

	.logo-item {
		margin-right: 16px;
		display: flex;
		align-items: center;
	}

	.logo-box {
		height: 36px;
		padding: 0 16px;
		background-color: rgba(255, 255, 255, 0.08); 
		border-radius: 999px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #F1F1F1;
		white-space: nowrap;
        overflow: hidden;
		border: 1px solid rgba(255, 255, 255, 0.1);
        min-width: 80px;
	}

	.logo-box.has-img {
		background-color: rgba(255, 255, 255, 0.05);
	}

	.logo-text {
		font-size: 11px;
		font-weight: 700;
		color: #F1F1F1;
		letter-spacing: 0.5px;
	}

    .partner-logo {
        height: 22px;
        width: auto;
        min-width: 60px;
        max-width: 120px;
    }
	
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

	.sk-role {
		height: 10px;
		width: 40px;
		border-radius: 2px;
	}

	.avatar-item.skeleton .avatar-ring {
		padding: 0;
		border-radius: 50%;
        background: none;
	}

    .logo-box.sk-bg {
        border-radius: 999px;
        border: none;
    }

	.marquee-reverse {
		animation-direction: reverse;
	}

	@keyframes marquee {
		0% { transform: translateX(0); }
		100% { transform: translateX(-50%); } /* Move by 50% assuming 2 groups */
	}

	.no-animation {
		animation: none !important;
	}
</style>
