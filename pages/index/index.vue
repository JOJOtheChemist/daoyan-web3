<template>
	<view class="content">
		<image class="logo" src="/static/logo.png"></image>
		<view class="text-area">
			<text class="title">{{title}}</text>
		</view>
		
		<view class="btn-container">
			<button class="product-btn" @tap="goToProductDetail">
				<text class="btn-icon">🎨</text>
				<text class="btn-text">查看产品详情</text>
			</button>
			
		<button class="activity-btn" @tap="goToActivityDetail">
			<text class="btn-icon">🎉</text>
			<text class="btn-text">查看活动详情</text>
		</button>
		
		<button class="review-btn" @tap="goToEventReview">
			<text class="btn-icon">📸</text>
			<text class="btn-text">活动回顾</text>
		</button>

		<button class="course-btn" @tap="goToCourseDetail">
			<text class="btn-icon">📚</text>
			<text class="btn-text">课程详情</text>
		</button>

		<button class="user-profile-btn" @tap="goToUserProfile">
			<text class="btn-icon">👤</text>
			<text class="btn-text">他人主页</text>
		</button>

		<button class="xlab-btn" @tap="goToXlabParty">
			<text class="btn-icon">⚡</text>
			<text class="btn-text">X-Lab 派对</text>
		</button>
		
		<button class="night-btn" @tap="goToNightParty">
			<text class="btn-icon">🌙</text>
			<text class="btn-text">夜店派对</text>
		</button>

		<button class="party-btn" @tap="goToPartyFlow">
			<text class="btn-icon">🥳</text>
			<text class="btn-text">Party Flow</text>
		</button>
	</view>
	</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			title: '中关村创坛'
		}
	},
	onLoad() {

		},
	methods: {
		goToProductDetail() {
			uni.navigateTo({
				url: '/pages/product-detail/product-detail'
			});
		},
	goToActivityDetail() {
			uni.navigateTo({
				url: '/pages/activity-detail/activity-detail'
			});
		},
		goToEventReview() {
			uni.navigateTo({
				url: '/pages/event-review/index'
			});
		},
		goToCourseDetail() {
			uni.navigateTo({
				url: '/pages/course-detail/course-detail'
			});
		},
		goToUserProfile() {
			uni.navigateTo({
				url: '/pages/user-profile/user-profile'
			});
		},
		goToXlabParty() {
			uni.navigateTo({
				url: '/pages/xlab-party/index'
			});
		},
		goToNightParty() {
			uni.navigateTo({
				url: '/pages/night-party/index'
			});
		},
		goToPartyFlow() {
			uni.navigateTo({
				url: '/pages/party-flow/index'
			});
		}
	}
	}
</script>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		background: #F3F4F8;
	}

	.logo {
		height: 200rpx;
		width: 200rpx;
		margin-bottom: 50rpx;
	}

	.text-area {
		display: flex;
		justify-content: center;
		margin-bottom: 80rpx;
	}

	.title {
		font-size: 48rpx;
		font-weight: 800;
		color: #1F2937;
	}
	
	.btn-container {
		padding: 0 40rpx;
		width: 100%;
	}
	
	.product-btn {
		background: linear-gradient(135deg, #6C5DD3 0%, #8B7FE8 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(108, 93, 211, 0.3);
		transition: transform 0.2s;
	}
	
	.product-btn::after {
		border: none;
	}
	
	.btn-icon {
		font-size: 40rpx;
	}
	
	.btn-text {
		font-size: 32rpx;
		font-weight: 700;
		color: #FFFFFF;
	}
	
	.activity-btn {
		background: linear-gradient(135deg, #C4F82B 0%, #A8E024 100%);
		color: #1F2937;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(196, 248, 43, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	
	.activity-btn::after {
		border: none;
	}
	
	.activity-btn .btn-text {
		color: #1F2937;
	}
	
	.review-btn {
		background: linear-gradient(135deg, #F59E0B 0%, #FB923C 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(245, 158, 11, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	
	.review-btn::after {
		border: none;
	}
	
	.review-btn .btn-text {
		color: #FFFFFF;
	}

	.course-btn {
		background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(16, 185, 129, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	.course-btn::after { border: none; }

	.user-profile-btn {
		background: linear-gradient(135deg, #EC4899 0%, #F472B6 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(236, 72, 153, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	.user-profile-btn::after { border: none; }

	.xlab-btn {
		background: linear-gradient(135deg, #6366f1 0%, #f43f5e 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(99, 102, 241, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	.xlab-btn::after { border: none; }

	.night-btn {
		background: linear-gradient(135deg, #121212 0%, #2a2a2a 100%);
		color: #CCFF00;
		border: 1px solid #CCFF00;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	.night-btn::after { border: none; }

	.party-btn {
		background: linear-gradient(135deg, #FF00CC 0%, #333399 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 48rpx;
		padding: 32rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		box-shadow: 0 16rpx 48rpx rgba(51, 51, 153, 0.3);
		transition: transform 0.2s;
		margin-top: 24rpx;
	}
	.party-btn::after { border: none; }
</style>
