<template>
	<view class="mentors-section">
		<view class="header">
			<text class="title">特聘专家导师</text>
		</view>
		
		<scroll-view class="mentors-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<view class="mentors-inner">
				<!-- Skeleton State -->
				<template v-if="loading || mentors.length === 0">
					<view v-for="i in 3" :key="'sk-'+i" class="mentor-card skeleton">
						<view class="mentor-header">
							<view class="mentor-avatar sk-bg"></view>
							<view class="mentor-meta">
								<view class="sk-name sk-bg"></view>
								<view class="sk-role sk-bg"></view>
							</view>
						</view>
						<view class="mentor-quote sk-bg" style="height: 40px; border: none;"></view>
					</view>
				</template>

				<!-- Mentors from DB -->
				<template v-else>
					<view v-for="(item, index) in mentors" :key="item._id || index" 
						class="mentor-card" @click="goToUserProfile(index)">
						<view class="mentor-header">
							<image :src="item.avatar" class="mentor-avatar" mode="aspectFill"></image>
							<view class="mentor-meta">
					<text class="mentor-name">{{ item.name }}</text>
					<text class="mentor-role">{{ item.title }}</text>
				</view>
						</view>
						<view class="mentor-quote">
							<text class="quote-mark start">“</text>
							<text class="quote-text">{{ item.quote }}</text>
							<text class="quote-mark end">”</text>
						</view>
					</view>
				</template>
				
				<view style="width: 16px; flex-shrink: 0;"></view>
			</view>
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
		props: {
			mentors: {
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
				const item = this.mentors[index]
				if (!item) return
				uni.navigateTo({
					url: `/pages/user-profile/user-profile?id=${item._id}`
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
		width: 100%;
		height: 130px; /* Increased height */
	}
	
	.mentors-inner {
		display: flex;
		flex-direction: row;
		padding: 4px 0;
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
		flex-shrink: 0;
	}
	
	.mentor-meta {
		display: flex;
		flex-direction: column;
	}
	
	.mentor-name {
		font-size: 14px;
		font-weight: 700;
		color: #F1F1F1;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 1;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mentor-role {
		font-size: 11px;
		font-weight: 400;
		color: #999999;
		margin-top: 2px;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 1;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.text-neon { color: #F9C830; }
	.text-cyan { color: #00F0FF; }
	.text-hot { color: #FF2E93; }
    
	.mentor-quote {
		background-color: rgba(0, 0, 0, 0.3);
		border-radius: 12px;
		padding: 8px 10px;
        display: flex;
        position: relative;
        overflow: hidden;
	}
	
	.quote-mark {
		font-family: serif;
		font-size: 16px;
		color: #F9C830;
        line-height: 1;
        opacity: 0.6;
        height: 12px;
	}
    
    .quote-mark.start {
        margin-right: 2px;
        align-self: flex-start;
    }
    
    .quote-mark.end {
        margin-left: 2px;
        align-self: flex-end;
        margin-top: 4px;
    }

	.quote-text {
		font-size: 10px;
		color: #d1d5db;
		line-height: 1.5;
		flex: 1;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
	
	.apply-card {
        /* width: 100%; removed to default to block width (auto) which respects padding */
        margin-top: 12px;
		background: linear-gradient(to right, #F9C830, #4ade80); /* from-neon to-green-400 */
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

	.sk-name {
		height: 14px;
		width: 60px;
		border-radius: 4px;
		margin-bottom: 6px;
	}

	.sk-role {
		height: 10px;
		width: 40px;
		border-radius: 2px;
	}

	.mentor-card.skeleton {
		background-color: #1a1a1a;
		border: 1px solid rgba(255, 255, 255, 0.02);
	}

	.mentor-card.skeleton .mentor-avatar {
		border: none;
	}
</style>
