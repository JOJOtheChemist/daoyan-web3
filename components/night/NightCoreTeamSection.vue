<template>
	<view class="team-section">
		<view class="header">
			<text class="title">核心共建团队</text>
		</view>
		
		<scroll-view class="team-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<view class="team-grid">
				<view class="member-card" v-for="(member, index) in teamMembers" :key="index" @click="goToUserProfile">
					<view class="member-info">
						<view class="avatar-wrapper">
							<image :src="member.image" class="member-avatar" mode="aspectFill"></image>
							<view class="status-dot" :class="member.status"></view>
						</view>
						<view class="member-details">
							<text class="member-name">{{member.name}}</text>
							<text class="member-role">{{member.role}}</text>
						</view>
					</view>
					<view class="view-profile">
						<view class="arrow-icon"></view>
					</view>
				</view>
                
                <view style="width: 16px; flex-shrink: 0;"></view>
			</view>
		</scroll-view>

		<view class="team-footer">
			<text class="footer-text">还有 12 位成员... </text>
			<text class="join-link">申请城市加盟</text>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightCoreTeamSection',
		data() {
			return {
				teamMembers: [
					{
						name: 'Elon Musk',
						role: 'Chief Engineer',
						image: 'https://i.pravatar.cc/150?u=33',
						status: 'neon'
					},
					{
						name: 'Sam Altman',
						role: 'AI Strategic',
						image: 'https://i.pravatar.cc/150?u=44',
						status: 'hot'
					},
					{
						name: 'Jensen Huang',
						role: 'Hardware Guru',
						image: 'https://i.pravatar.cc/150?u=55',
						status: 'neon'
					},
					{
						name: 'Vitalik Buterin',
						role: 'Web3 Architect',
						image: 'https://i.pravatar.cc/150?u=66',
						status: ''
					}
				]
			}
		},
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
	.team-section {
		/* margin-top removed to rely on parent flex gap */
	}
	
	.header {
		margin-bottom: 8px;
		padding: 0 8px;
	}
	
	.title {
		font-weight: 700;
		font-size: 16px;
		color: #F1F1F1;
	}
	
	.team-scroll {
		width: 100%;
		display: flex;
		flex-direction: row;
	}
	
	.team-grid {
		display: flex;
		flex-direction: column;
		flex-wrap: wrap;
		height: 130px; /* Force 2 rows */
		gap: 10px;
	}
	
	.member-card {
		background-color: #1c1c1e; /* card */
		border-radius: 9999px; /* rounded-full */
		padding: 6px 12px 6px 6px;
		border: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 200px; /* Increased from 180px */
		height: 60px;
		flex-shrink: 0;
		margin-right: 12px;
		box-sizing: border-box;
	}
	
	.member-info {
		display: flex;
		align-items: center;
		gap: 12px;
		flex: 1;
		min-width: 0;
	}
	
	.avatar-wrapper {
		position: relative;
		width: 40px;
		height: 40px;
		flex-shrink: 0;
	}
	
	.member-avatar {
		width: 40px;
		height: 40px;
		border-radius: 50%;
	}
	
	.status-dot {
		position: absolute;
		bottom: 0;
		right: 0;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		border: 2px solid #1c1c1e;
	}
	
	.status-dot.neon {
		background-color: #D4FF00;
	}
	
	.status-dot.hot {
		background-color: #FF2E93;
	}
	
	.member-details {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}
	
	.member-name {
		font-size: 14px;
		font-weight: 700;
		color: #FFFFFF;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	
	.member-role {
		font-size: 10px;
		color: #9ca3af; /* gray-400 */
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	
	.view-profile {
		flex-shrink: 0;
		margin-left: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.arrow-icon {
		width: 6px;
		height: 6px;
		border-top: 1.5px solid #6b7280;
		border-right: 1.5px solid #6b7280;
		transform: rotate(45deg);
		margin-right: 2px;
	}
	
	.team-footer {
		text-align: center;
		padding: 0;
		margin-top: 4px;
	}
	
	.footer-text {
		font-size: 12px;
		color: #6b7280; /* gray-500 */
	}
	
	.join-link {
		font-size: 12px;
		color: #D4FF00; /* neon */
		text-decoration: underline;
		margin-left: 4px;
	}
</style>
