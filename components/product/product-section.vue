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
						</view>
						
						<view class="name-row">
							<view class="prod-name">{{ item.name }}</view>
							<view class="rating-inline" v-if="hasScore(item)">
								<text class="rating-star">★</text>
								<text class="rating-score">{{ getScore(item) }}</text>
							</view>
						</view>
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
		name: 'ProductSection',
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
		mounted() {
			console.log('ProductSection mounted, products:', this.products);
		},
		watch: {
			products: {
				handler(newVal) {
					console.log('ProductSection products updated:', newVal);
					if (newVal && newVal.length > 0) {
						console.log('Sample product score:', this.getScore(newVal[0]));
					}
				},
				deep: true,
				immediate: true
			}
		},
		methods: {
			goToProductDetail(index) {
				const item = this.products[index]
				console.log('Clicked product:', item)
				
				if (!item) return
				
				// Fallback: check _id first, then id
				const productId = item._id || item.id
				
				if (!productId) {
					console.error('Product ID missing for item:', item)
					uni.showToast({
						title: '产品ID缺失',
						icon: 'none'
					})
					return
				}
				
				uni.navigateTo({
					url: `/pages/product-detail/product-detail?id=${productId}`
				})
			},
			getPlaceholder(name) {
				if (!name) return 'AI'
				return name.substring(0, 2).toUpperCase()
			},
			hasScore(item) {
				const s = this.getScore(item);
				return s !== 0 && s !== '0' && s !== '0.0' && s !== '';
			},
			getScore(item) {
				if (item.review_stats && item.review_stats.avg_score > 0) {
					return Number(item.review_stats.avg_score).toFixed(1);
				}
				if (item.rating) {
					// Fallback to legacy string rating if no real reviews yet
					return String(item.rating).replace('⭐', '').trim();
				}
				return 0;
			},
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
        color: #F9C830;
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
        color: #F9C830;
        background: rgba(204, 255, 0, 0.1);
    }

	.rating {
		font-size: 10px;
		color: #64748b;
	}

	/* New Layout Styles */
	.name-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 4px;
	}
	
	.prod-name {
		font-weight: 700;
		font-size: 14px;
		color: #F1F1F1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		flex: 1;
		margin-bottom: 0; /* Reset */
		margin-right: 4px;
	}
	
	.rating-inline {
		display: flex;
		align-items: center;
		gap: 2px;
		background: rgba(255, 255, 255, 0.1);
		padding: 2px 4px;
		border-radius: 4px;
		flex-shrink: 0;
	}
	
	.rating-star {
		font-size: 10px;
		color: #FFD700;
		line-height: 1;
	}
	
	.rating-score {
		font-size: 10px;
		color: #F9C830;
		font-weight: 700;
		line-height: 1;
	}

	.prod-desc {
		font-size: 10px; 
		color: #94a3b8; 
		background: rgba(255, 255, 255, 0.03); 
		padding: 6px; 
		border-radius: 8px;
		white-space: normal;
        line-height: 1.4;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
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
