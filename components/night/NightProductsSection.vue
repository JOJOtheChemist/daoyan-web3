<template>
	<view class="product-section">
		<view class="section-header">
			<view class="title">AI 装备库</view>
			<view class="subtitle">顶级 AI 工具与硬件装备</view>
		</view>
		
		<scroll-view class="product-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<view class="product-card" @click="goToProductDetail">
				<view class="prod-img-box">
					<view class="prod-placeholder">AI</view>
				</view>
				<view class="card-footer">
					<view class="prod-meta">
						<view class="prod-tag">软件</view>
						<text class="rating">4.9⭐</text>
					</view>
					<view class="prod-name">Prompt 精灵</view>
					<view class="prod-desc">"写提示词效率翻倍！"</view>
				</view>
			</view>
			
			<view class="product-card" @click="goToProductDetail">
				<view class="prod-img-box neon-border">
					<view class="prod-placeholder highlight">HW</view>
				</view>
				<view class="card-footer">
					<view class="prod-meta">
						<view class="prod-tag highlight">硬件</view>
						<text class="rating">New</text>
					</view>
					<view class="prod-name">AI 摄影支架</view>
					<view class="prod-desc">"自动跟拍很丝滑"</view>
				</view>
			</view>

			<!-- Placeholder for more items -->
			<view class="product-card" @click="goToProductDetail">
				<view class="prod-img-box">
					<view class="prod-placeholder">APP</view>
				</view>
				<view class="card-footer">
					<view class="prod-meta">
						<view class="prod-tag">插件</view>
						<text class="rating">Popular</text>
					</view>
					<view class="prod-name">智能抠图助手</view>
					<view class="prod-desc">"一键背景无缝替换"</view>
				</view>
			</view>
			
			<view style="width: 16px; flex-shrink: 0;"></view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightProductsSection',
		methods: {
			goToProductDetail() {
				uni.navigateTo({
					url: '/pages/product-detail/product-detail'
				})
			}
		}
	}
</script>

<style scoped>
	.product-section {
		margin-top: 8px;
	}

	.section-header {
		padding: 0 8px;
		margin-bottom: 12px;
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

	.product-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		width: 100%;
	}

	.product-card {
		background-color: #121212;
		border-radius: 24px;
		padding: 12px;
		display: inline-flex;
		flex-direction: column;
		border: 1px solid rgba(255, 255, 255, 0.05);
		width: 160px;
		margin-right: 12px;
		flex-shrink: 0;
	}

	.prod-img-box {
		width: 100%;
		height: 100px;
		background: #1a1a1a;
		border-radius: 16px;
		margin-bottom: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.prod-placeholder {
		font-size: 18px;
		font-weight: 800;
		color: #334155;
		letter-spacing: 2px;
	}
    
    .prod-placeholder.highlight {
        color: #CCFF00;
        opacity: 0.8;
    }
    
    .neon-border {
        border: 1px solid rgba(204, 255, 0, 0.2);
    }

	.prod-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 4px;
	}

	.prod-tag {
		font-size: 10px;
		color: #94a3b8;
		background: rgba(255, 255, 255, 0.05);
		padding: 2px 8px;
		border-radius: 6px;
	}
    
    .prod-tag.highlight {
        color: #CCFF00;
        background: rgba(204, 255, 0, 0.1);
    }

	.rating {
		font-size: 10px;
		color: #64748b;
	}

	.prod-name {
		font-weight: 700;
		font-size: 14px;
		color: #F1F1F1;
		margin-bottom: 4px;
		white-space: normal;
	}
	
	.prod-desc {
		font-size: 10px; 
		color: #94a3b8; 
		background: rgba(255, 255, 255, 0.03); 
		padding: 6px; 
		border-radius: 8px;
		white-space: normal;
	}
</style>
