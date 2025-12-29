<template>
	<view class="product-section">
		<view class="section-header">
			<view class="title">AI 装备库</view>
			<view class="subtitle">顶级 AI 工具与硬件装备</view>
		</view>
		
		<scroll-view class="product-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<!-- Skeleton State -->
			<template v-if="loading || products.length === 0">
				<view v-for="i in 3" :key="'sk-'+i" class="product-card skeleton">
					<view class="prod-img-box sk-bg"></view>
					<view class="card-footer">
						<view class="prod-meta">
							<view class="sk-tag sk-bg"></view>
							<view class="sk-rating sk-bg"></view>
						</view>
						<view class="sk-name sk-bg"></view>
						<view class="sk-desc sk-bg"></view>
					</view>
				</view>
			</template>

			<!-- Products from DB -->
			<template v-else>
				<view v-for="(item, index) in products" :key="item._id || index" 
					class="product-card" @click="goToProductDetail(index)">
					<view class="prod-img-box" :class="{'neon-border': item.is_highlight}">
						<image v-if="item.cover_image" :src="item.cover_image" class="prod-image" mode="aspectFill"></image>
						<view v-else class="prod-placeholder" :class="{highlight: item.is_highlight}">
							{{ getPlaceholder(item.name) }}
						</view>
					</view>
					<view class="card-footer">
						<view class="prod-meta">
							<view class="prod-tag" :class="{highlight: item.is_highlight}">{{ item.tags && item.tags[0] }}</view>
							<text class="rating">{{ item.rating }}</text>
						</view>
						<view class="prod-name">{{ item.name }}</view>
						<view class="prod-desc">{{ item.description }}</view>
					</view>
				</view>
			</template>
			
			<view style="width: 16px; flex-shrink: 0;"></view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightProductsSection',
		props: {
			products: {
				type: Array,
				default: () => []
			},
			loading: {
				type: Boolean,
				default: false
			}
		},
		methods: {
			goToProductDetail(index) {
				const item = this.products[index]
				if (!item) return
				uni.navigateTo({
					url: `/pages/product-detail/product-detail?id=${item._id}`
				})
			},
			getPlaceholder(name) {
				if (!name) return 'AI'
				return name.substring(0, 2).toUpperCase()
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
		height: 220px; /* Explicit height to prevent content being cut off */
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
    
    .prod-image {
        width: 100%;
        height: 100%;
        border-radius: 16px;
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
        line-height: 1.4;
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

	.sk-tag {
		height: 14px;
		width: 40px;
		border-radius: 4px;
	}

	.sk-rating {
		height: 10px;
		width: 20px;
		border-radius: 2px;
	}

	.sk-name {
		height: 16px;
		width: 80%;
		border-radius: 4px;
		margin-bottom: 8px;
	}

	.sk-desc {
		height: 30px;
		width: 100%;
		border-radius: 8px;
	}

	.product-card.skeleton {
		background-color: #1a1a1a;
		border: 1px solid rgba(255, 255, 255, 0.02);
	}
</style>
