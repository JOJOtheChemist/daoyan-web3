<template>
	<view>
		<view class="product-section">
			<view class="section-header" style="margin-bottom:8px;">
				<view class="h-title">AI 装备库 🤖</view>
			</view>
			<view class="product-grid">
				<view class="product-card">
					<view class="prod-img">🧠</view>
					<view style="display:flex; justify-content:space-between;">
						<view class="prod-tag">软件</view>
						<text style="font-size:9px; color:#94a3b8;">4.9⭐</text>
					</view>
					<view style="font-weight:700; font-size:13px; margin:4px 0;">Prompt 精灵</view>
					<view class="prod-desc">
						"写提示词效率翻倍！"
					</view>
				</view>
				<view class="product-card">
					<view class="prod-img" style="background:#ffe4e6; color:#f43f5e;">📸</view>
					<view style="display:flex; justify-content:space-between;">
						<view class="prod-tag" style="color:#f43f5e; background:#ffe4e6;">硬件</view>
						<text style="font-size:9px; color:#94a3b8;">New</text>
					</view>
					<view style="font-weight:700; font-size:13px; margin:4px 0;">AI 摄影支架</view>
					<view class="prod-desc">
						"自动跟拍很丝滑"
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'XlabProducts'
	}
</script>

<style scoped>
	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
	}

	.h-title {
		font-size: 20px;
		font-weight: 800;
		line-height: 1;
	}

	.product-section {
		padding: 0 16px;
		margin-top: 10px;
	}

	.product-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.product-card {
		background: white;
		border-radius: 20px;
		padding: 12px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
	}

	.prod-img {
		width: 100%;
		height: 80px;
		background: #e0e7ff;
		border-radius: 14px;
		margin-bottom: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 30px;
	}

	.prod-tag {
		font-size: 9px;
		color: #f43f5e;
		background: #ffe4e6;
		padding: 2px 6px;
		border-radius: 4px;
	}
	
	.prod-desc {
		font-size: 9px; 
		color: #64748b; 
		background: #f1f5f9; 
		padding: 4px; 
		border-radius: 4px; 
		margin-top: 4px;
	}


</style>
