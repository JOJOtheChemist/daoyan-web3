<template>
	<view class="team-section">
		<view class="header">
			<text class="title">核心共建团队</text>
		</view>
		
		<view class="team-list">
			<!-- Member 1 -->
			<view class="member-card">
				<view class="member-info">
					<view class="avatar-wrapper">
						<image src="https://i.pravatar.cc/150?u=33" class="member-avatar" mode="aspectFill"></image>
						<view class="status-dot neon"></view>
					</view>
					<view class="member-details">
						<text class="member-name">Jason Ma</text>
						<text class="member-role">北京 · 城市主理人</text>
					</view>
				</view>
				<view class="view-profile">
					<text class="profile-link">查看主页 -></text>
				</view>
			</view>
			
			<!-- Member 2 -->
			<view class="member-card">
				<view class="member-info">
					<view class="avatar-wrapper">
						<image src="https://i.pravatar.cc/150?u=44" class="member-avatar" mode="aspectFill"></image>
						<view class="status-dot hot"></view>
					</view>
					<view class="member-details">
						<text class="member-name">Chloe Li</text>
						<text class="member-role">上海 · 城市主理人</text>
					</view>
				</view>
				<view class="view-profile">
					<text class="profile-link">查看主页 -></text>
				</view>
			</view>
			
			<view class="team-footer">
				<text class="footer-text">还有 12 位成员... </text>
				<text class="join-link">申请城市加盟</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightCoreTeamSection',
		data() {
			return {}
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
	
	.team-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	
	.member-card {
		background-color: #1c1c1e; /* card */
		border-radius: 9999px; /* rounded-full */
		padding: 8px 16px 8px 8px;
		border: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	
	.member-info {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	
	.avatar-wrapper {
		position: relative;
		width: 40px;
		height: 40px;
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
	}
	
	.member-name {
		font-size: 14px;
		font-weight: 700;
		color: #FFFFFF;
	}
	
	.member-role {
		font-size: 10px;
		color: #9ca3af; /* gray-400 */
	}
	
	.view-profile {
		/* hover effect would go here but this is mobile mainly */
	}
	
	.profile-link {
		font-size: 10px;
		color: #6b7280; /* gray-500 */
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
