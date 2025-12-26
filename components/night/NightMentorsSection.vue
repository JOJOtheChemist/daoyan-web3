<template>
	<view class="mentors-section">
		<view class="header">
			<text class="title">特聘专家导师</text>
		</view>
		
		<scroll-view class="mentors-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<!-- Mentor 1 -->
			<view class="mentor-card" @click="goToUserProfile">
				<view class="mentor-header">
					<image src="https://i.pravatar.cc/150?u=10" class="mentor-avatar" mode="aspectFill"></image>
					<view class="mentor-meta">
						<text class="mentor-name">林一鸣</text>
						<text class="mentor-role">腾讯设计总监</text>
					</view>
				</view>
				<view class="mentor-quote">
					<text class="quote-text">"设计的本质是解决问题，希望能在这个社区看到更多思考..."</text>
				</view>
			</view>
			
			<!-- Mentor 2 -->
			<view class="mentor-card" @click="goToUserProfile">
				<view class="mentor-header">
					<image src="https://i.pravatar.cc/150?u=20" class="mentor-avatar" mode="aspectFill"></image>
					<view class="mentor-meta">
						<text class="mentor-name">Sarah.W</text>
						<text class="mentor-role">红杉资本VP</text>
					</view>
				</view>
				<view class="mentor-quote">
					<text class="quote-text">"寻找下一个能够改变社交方式的独角兽项目。"</text>
				</view>
			</view>
			
            <view style="width: 16px; flex-shrink: 0;"></view>
		</scroll-view>
		
		<!-- Application Card -->
		<view class="apply-card">
			<view class="apply-content">
				<text class="apply-title">成为共建导师</text>
				<text class="apply-subtitle">获全站流量曝光 + 课程分销权</text>
			</view>
			<view class="apply-btn">
				<text class="apply-btn-text">申请</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightMentorsSection',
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
	.mentors-section {
		/* margin-top removed to rely on parent flex gap */
	}
	
	.header {
		margin-bottom: 16px;
		padding: 0 8px;
	}
	
	.title {
		font-weight: 700;
		font-size: 16px;
		color: #F1F1F1;
	}
	
	.mentors-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
        /* gap not supported in scroll-view usually, using margin on child */
	}
	
	.mentor-card {
		background-color: #2c2c2e; /* cardHover */
		border-radius: 16px; /* Reduced radius slightly for mobile */
		padding: 8px 8px 4px 8px; /* Further reduced padding */
		border: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		flex-direction: column;
		gap: 4px; /* Further reduced gap */
		width: 230px; /* ~1.5 cards on mobile */
        flex-shrink: 0;
        margin-right: 12px; /* Emulate gap */
		box-sizing: border-box;
	}

	.mentor-header {
		display: flex;
		align-items: center;
		gap: 8px; /* Reduced gap */
	}
	
	.mentor-avatar {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		border: 1px solid rgba(255, 255, 255, 0.2);
	}
	
	.mentor-meta {
		display: flex;
		flex-direction: column;
	}
	
	.mentor-name {
		font-size: 14px;
		font-weight: 700;
		color: #F1F1F1;
	}
	
	.mentor-role {
		font-size: 10px;
		color: #9ca3af; /* gray-400 */
	}
    
	.mentor-quote {
		background-color: rgba(0, 0, 0, 0.3);
		border-radius: 12px;
		padding: 6px 8px; /* Reduced vertical padding */
        white-space: normal; /* Allow text wrap inside card */
        margin-bottom: 0;
	}
	
	.quote-text {
		font-size: 10px;
		color: #d1d5db; /* gray-300 */
		line-height: 1.4;
		/* line-clamp-2 equivalent */
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
	
	.apply-card {
        /* width: 100%; removed to default to block width (auto) which respects padding */
        margin-top: 12px;
		background: linear-gradient(to right, #D4FF00, #4ade80); /* from-neon to-green-400 */
		border-radius: 24px;
		padding: 12px 16px 12px 12px; /* padding-right increased slightly */
		display: flex;
		align-items: center;
		justify-content: space-between;
		color: #000000;
        box-sizing: border-box; /* Ensure padding doesn't overflow */
	}
	
	.apply-content {
		display: flex;
		flex-direction: column;
	}
	
	.apply-title {
		font-size: 16px;
		font-weight: 700;
	}
	
	.apply-subtitle {
		font-size: 12px;
		font-weight: 500;
		opacity: 0.8;
	}
	
	.apply-btn {
		background-color: #000000;
		padding: 8px 16px;
		border-radius: 9999px;
	}
	
	.apply-btn-text {
		color: #FFFFFF;
		font-size: 12px;
		font-weight: 700;
	}
</style>
