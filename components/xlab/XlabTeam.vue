<template>
	<view class="team-row">
		<view class="team-container">
			<view style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
				<text style="font-weight:800; font-size:14px;">🛠️ 核心共建团队</text>
				<text style="font-size:10px; color:#6366f1;">查看全部 ></text>
			</view>
			<view class="team-grid">
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=T1" class="team-member"></image>
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=T2" class="team-member"></image>
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=T3" class="team-member"></image>
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=T4" class="team-member"></image>
				<image src="https://api.dicebear.com/7.x/avataaars/svg?seed=T5" class="team-member"></image>
				<view class="team-join">＋</view>
			</view>
			<view style="font-size:10px; color:#64748b; margin-top:4px;">
				加入共建团队，享受 90% 收益分成与决策权。
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'XlabTeam'
	}
</script>

<style scoped>
	.team-row {
		padding: 0 16px;
		margin-top: 24px;
	}

	.team-container {
		background: white;
		border-radius: 24px;
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.team-grid {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}

	.team-member {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: #eee;
		border: 2px solid white;
		box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
	}

	.team-join {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: #1e293b;
		color: white;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 18px;
	}
</style>
