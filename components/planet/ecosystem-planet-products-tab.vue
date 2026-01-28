<template>
	<view class="products-tab">
		<ecosystem-guest-grid :guests="productList" :loading="productLoading" @click="goToProductDetail" />
		
		<view v-if="productList.length === 0 && !productLoading" class="placeholder-view">
			<text class="placeholder-text">暂无 BP 项目</text>
		</view>

		<!-- No more data hint -->
		<view v-if="productList.length > 0 && !productLoading" class="no-more-hint">
			<text class="no-more-text">已加载全部 {{ productList.length }} 个项目</text>
		</view>
	</view>
</template>

<script>
import EcosystemGuestGrid from '@/components/ecosystem/ecosystem-guest-grid.vue'

export default {
	name: 'EcosystemPlanetProductsTab',
	components: {
		EcosystemGuestGrid
	},
	data() {
		return {
			productList: [],
			productLoading: false
		}
	},
	created() {
		this.loadProducts()
	},
	methods: {
		async loadProducts() {
			this.productLoading = true
			try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.getProducts({ onlyWithBP: true })
				
				if (res.code === 0) {
					this.productList = res.data.map(p => {
						// Flexible Score Parsing
						let score = '0.0'; 
						if (p.review_stats && p.review_stats.avg_score > 0) {
							score = Number(p.review_stats.avg_score).toFixed(1);
						} else if (p.rating) {
							// Pass through string ratings like "New" or "4.9⭐"
							score = String(p.rating).replace('⭐', '').trim();
						}
						
						return {
							_id: p._id,
							name: p.name,
							title: p.introduction || (p.description ? p.description.substring(0, 20) : ''),
							avatar: p.cover_image,
							tags: p.tags,
							score: score,
							type: 'product' // Add type to distinguish in the grid
						};
					})
				}
			} catch (e) {
				console.error('Failed to load products:', e)
			} finally {
				this.productLoading = false
			}
		},
		goToProductDetail(product) {
			uni.navigateTo({
				url: `/pages/product-detail/product-detail?id=${product._id}`
			})
		}
	}
}
</script>

<style scoped>
.products-tab {
	width: 100%;
}

.placeholder-view {
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 400px;
	padding: 60px 20px;
}

.placeholder-text {
	font-size: 16px;
	color: #64748b;
	font-weight: 600;
}

.no-more-hint {
	display: flex;
	justify-content: center;
	padding: 24px 0 40px;
}

.no-more-text {
	font-size: 11px;
	color: #4b5563;
	font-weight: 600;
}
</style>
