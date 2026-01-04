<template>
	<view class="night-planet-flow">
		<!-- DEBUG INFO -->
		<view v-if="items.length === 0" style="padding: 20px; text-align: center; color: #ff4d4d; font-size: 12px;">
			[Debug] Items: {{ items.length }} | Error: {{ errorMsg || 'None' }}
			<br/>Please check 'Verify DB' page if count is 0.
		</view>

		<night-planet-flow-header 
			:active-tab="activeTab" 
			:is-single="isSingle"
			@update:activeTab="activeTab = $event"
			@toggle-layout="isSingle = !isSingle"
		/>
		
		<!-- Guest Pool (activeTab 1) -->
		<template v-if="activeTab === 1">
			<!-- Identity Filter Bar -->
			<scroll-view scroll-x class="identity-filter-bar" v-if="availableIdentities.length > 0">
				<view class="filter-items">
					<view 
						class="filter-tag" 
						:class="{ active: selectedIdentity === '全部' }"
						@click="selectedIdentity = '全部'"
					>
						<text class="filter-tag-text">全部</text>
					</view>
					<view 
						v-for="idnt in availableIdentities" 
						:key="idnt"
						class="filter-tag"
						:class="{ active: selectedIdentity === idnt }"
						@click="selectedIdentity = idnt"
					>
						<text class="filter-tag-text">{{ idnt }}</text>
					</view>
				</view>
			</scroll-view>

			<!-- Guest container (Page level scroll) -->
			<view class="guest-container">
				<!-- Multi-column grid -->
				<night-guest-grid v-if="!isSingle" :guests="filteredGuestList" :loading="guestLoading" />
				<!-- Single-column list -->
				<night-guest-list v-else :guests="filteredGuestList" :loading="guestLoading" />
				
				<!-- Load more indicator -->
				<view v-if="hasMoreGuests && !guestLoading" class="load-more-hint">
					<view class="dot-spin">
						<view class="dot"></view>
						<view class="dot"></view>
						<view class="dot"></view>
					</view>
					<text class="load-more-text">加载更多嘉宾...</text>
				</view>
				
				<!-- No more data -->
				<view v-if="!hasMoreGuests && guestList.length > 0" class="no-more-hint">
					<text class="no-more-text">已加载全部 {{ guestList.length }} 位嘉宾</text>
				</view>
			</view>
		</template>
		
		<!-- BP Pool (activeTab 2) -->
		<view v-else-if="activeTab === 2" class="guest-container">
			<night-guest-grid :guests="productList" :loading="productLoading" @click="goToProductDetail" />
			
			<view v-if="productList.length === 0 && !productLoading" class="placeholder-view">
				<text class="placeholder-text">暂无 BP 项目</text>
			</view>

			<!-- No more data hint -->
			<view v-if="productList.length > 0 && !productLoading" class="no-more-hint">
				<text class="no-more-text">已加载全部 {{ productList.length }} 个项目</text>
			</view>
		</view>
		
		<!-- Original content for tabs 0-2 -->
		<template v-else>
			<!-- Double Column Masonry -->
			<night-planet-flow-masonry v-if="!isSingle">
				<template slot="col-0">
					<view v-for="(item, index) in leftColumnItems" :key="item.id">
						<night-planet-flow-card-event v-if="item.type === 'event' || item.type === 'course'" :item="item" />
						<night-planet-flow-card-review v-if="item.type === 'review'" :item="item" />
					</view>
				</template>
				<template slot="col-1">
					<view v-for="(item, index) in rightColumnItems" :key="item.id">
						<night-planet-flow-card-event v-if="item.type === 'event' || item.type === 'course'" :item="item" />
						<night-planet-flow-card-review v-if="item.type === 'review'" :item="item" />
					</view>
				</template>
			</night-planet-flow-masonry>

			<!-- Single Column List -->
			<view class="single-column-list" v-else>
				<view v-for="(item, index) in items" :key="item.id">
					<night-planet-flow-card-event v-if="item.type === 'event' || item.type === 'course'" :item="item" :is-large="true" />
					<night-planet-flow-card-review v-if="item.type === 'review'" :item="item" :is-large="true" />
				</view>
			</view>
			
			<view class="loading-more">
				<view class="dot-spin">
					<view class="dot"></view>
					<view class="dot"></view>
					<view class="dot"></view>
				</view>
				<text class="loading-text">加载更多星球动态...</text>
			</view>
		</template>

		<!-- Publish Button FAB -->
		<view class="fab-btn" @click="goToPublish">
			<text class="fab-icon">+</text>
		</view>
	</view>
</template>

<script>
import NightPlanetFlowHeader from '@/components/night/night-planet-flow-header.vue'
import NightPlanetFlowMasonry from '@/components/night/night-planet-flow-masonry.vue'
import NightPlanetFlowCardEvent from '@/components/night/night-planet-flow-card-event.vue'
import NightPlanetFlowCardReview from '@/components/night/night-planet-flow-card-review.vue'
import NightGuestGrid from '@/components/night/night-guest-grid.vue'
import NightGuestList from '@/components/night/night-guest-list.vue'

export default {
	name: 'NightPlanetFlow',
	components: {
		NightPlanetFlowHeader,
		NightPlanetFlowMasonry,
		NightPlanetFlowCardEvent,
		NightPlanetFlowCardReview,
		NightGuestGrid,
		NightGuestList
	},
	data() {
		return {
			activeTab: 0,
			isSingle: false,
			items: [],
			guestList: [],
			guestLoading: false,
			selectedIdentity: '全部',
			guestPage: 0,
			guestPageSize: 30,
			guestTotal: 0,
			guestTotal: 0,
			loadingMore: false,
			errorMsg: '',
			// Project / BP Pool
			productList: [],
			productLoading: false
		}
	},
	watch: {
		activeTab(newTab) {
			if (newTab === 1 && this.guestList.length === 0) {
				this.loadGuests()
			} else if (newTab === 2 && this.productList.length === 0) {
				this.loadProducts()
			}
		}
	},
	created() {
		this.loadData()
		// Listen for tab switch event
		uni.$on('switchPlanetTab', this.handleTabSwitch)
		// Listen for refresh triggers
		uni.$on('refreshDynamics', this.loadData)
	},
	beforeDestroy() {
		uni.$off('switchPlanetTab', this.handleTabSwitch)
		uni.$off('refreshDynamics', this.loadData)
	},
	methods: {
		handleTabSwitch(tabIndex) {
			this.activeTab = tabIndex
		},
		async loadData() {
			const db = uniCloud.database()
			
			try {
				// Fetch using JQL Join (more compatible with ClientDB)
				// Syntax: collection('mainItem, joinedItem1, joinedItem2')
				// This relies on schema foreignKey definitions
				const dynamicsRes = await db.collection('dynamics,guest_profiles,activities')
					.field('content, images, likes, created_at, guest_id{name, title, avatar}, linked_event_id{title, cover_image, start_date}')
					.orderBy('_id desc') // Use ID for safer sorting if created_at is missing
					.limit(20)
					.get()
				
				const dynamics = dynamicsRes.result.data.map(item => {
					// In JQL map, foreign key fields become arrays [ { ... } ]
					const author = item.guest_id && item.guest_id[0] ? item.guest_id[0] : {}
					const event = item.linked_event_id && item.linked_event_id[0] ? item.linked_event_id[0] : null
					
					const doc = {
						id: item._id,
						type: 'review',
						userId: author._id, // Added for profile navigation
						userName: author.name || '神秘嘉宾',
						title: author.title || '',
						title: author.title || '',
						userAvatar: author.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest',
						content: item.content,
						topImage: item.images && item.images.length > 0 ? item.images[0] : null,
						images: item.images || [],
						likes: item.likes || 0,
						time: this.formatTime(item.created_at)
					}
					
					if (event) {
						doc.linkedEvent = {
							name: event.title,
							thumb: event.cover_image,
							date: this.formatEventDate(event.start_date)
						}
					}
					
					return doc
				})

				this.items = dynamics
				this.errorMsg = '' // Clear error on success

			} catch (e) {
				console.error('Failed to load planet flow data:', e)
				this.errorMsg = e.message
			}
		},
		formatTime(timestamp) {
			if (!timestamp) return ''
			
			// Handle special timestamp objects (UniCloud/Mongo)
			let ts = timestamp
			if (typeof timestamp === 'object') {
				// If it has a toMillis method or similar, use it, otherwise try standard conversion
				// Commonly timestamp objects have .date or .milliseconds or similar, but simplified:
				// If it's a Date object
				if (timestamp instanceof Date) {
					ts = timestamp.getTime()
				} 
				// If strictly object but not Date (likely DB Timestamp), try checking if we can cast
				// For now, if we can't parse, default to Date.now() to avoid crash, but log it
			}
			
			const now = Date.now()
			const diff = now - ts
			
			if (isNaN(diff)) {
				// Fallback if timestamp calculation failed
				const date = new Date(timestamp)
				if (!isNaN(date.getTime())) {
					return `${date.getMonth() + 1}.${date.getDate()}`
				}
				return ''
			}
			
			if (diff < 60000) return '刚刚'
			if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
			if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
			if (diff < 259200000) return Math.floor(diff / 86400000) + '天前'
			
			const date = new Date(ts)
			return `${date.getMonth() + 1}.${date.getDate()}`
		},
		formatEventDate(timestamp) {
			if (!timestamp) return ''
			const date = new Date(timestamp)
			return `${date.getFullYear()}.${date.getMonth() + 1}`
		},
		async loadGuests(reset = false) {
			if (reset) {
				this.guestPage = 0
				this.guestList = []
			}
			
			this.guestLoading = true
			try {
				const db = uniCloud.database()
				const skip = this.guestPage * this.guestPageSize
				
				// Get total count on first load
				if (this.guestPage === 0) {
					const countRes = await db.collection('guest_profiles').count()
					this.guestTotal = countRes.result.total
				}
				
				const res = await db.collection('guest_profiles')
					.skip(skip)
					.limit(this.guestPageSize)
					.get()
				
				this.guestList = [...this.guestList, ...res.result.data]
				this.guestPage++
				
				console.log(`Loaded ${res.result.data.length} guests, total: ${this.guestList.length}/${this.guestTotal}`)
			} catch (e) {
				console.error('Failed to load guests:', e)
			} finally {
				this.guestLoading = false
			}
		},
		async loadMoreGuests() {
			if (this.loadingMore || !this.hasMoreGuests) return
			
			this.loadingMore = true
			try {
				await this.loadGuests(false)
			} finally {
				this.loadingMore = false
			}
		},
		// Universal entry for "load more" triggered by page scroll
		onReachBottomTrigger() {
			if (this.activeTab === 1) {
				this.loadMoreGuests()
			} else if (this.activeTab === 0) {
				// Potential for dynamic loading more in future
				console.log('Load more planet discovery...')
			}
		},
		goToPublish() {
			uni.navigateTo({
				url: '/pages/publish-dynamic/index'
			})
		},
		async loadProducts() {
			this.productLoading = true
			try {
				const db = uniCloud.database()
				// Only show published projects (status 1)
				const res = await db.collection('products')
					.where('status == 1')
					.orderBy('order', 'desc')
					.orderBy('created_at', 'desc')
					.get()
				
				// Map product to guest-grid format (name, title, avatar)
				this.productList = res.result.data.map(p => ({
					_id: p._id,
					name: p.name,
					title: p.introduction || p.description.substring(0, 20),
					avatar: p.cover_image,
					tags: p.tags
				}))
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
	},
	computed: {
		leftColumnItems() {
			return this.items.filter((_, index) => index % 2 === 0)
		},
		rightColumnItems() {
			return this.items.filter((_, index) => index % 2 !== 0)
		},
		availableIdentities() {
			const ids = new Set()
			this.guestList.forEach(guest => {
				if (guest.identities && Array.isArray(guest.identities)) {
					guest.identities.forEach(idnt => ids.add(idnt))
				}
			})
			return Array.from(ids)
		},
		filteredGuestList() {
			if (this.selectedIdentity === '全部') {
				return this.guestList
			}
			return this.guestList.filter(guest => 
				guest.identities && guest.identities.includes(this.selectedIdentity)
			)
		},
		hasMoreGuests() {
			return this.guestList.length < this.guestTotal
		}
	}
}
</script>

<style scoped>
.night-planet-flow {
	width: 100%;
	background-color: transparent;
	min-height: 100vh;
}

.single-column-list {
	padding: 16px;
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.loading-more {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 40px 0 60px;
	gap: 12px;
}

.loading-text {
	font-size: 11px;
	color: #4b5563;
}

.dot-spin {
	display: flex;
	gap: 6px;
}

.dot {
	width: 6px;
	height: 6px;
	background: #CCFF00;
	border-radius: 50%;
	animation: bounce 0.6s infinite alternate;
}

.dot:nth-child(2) {
	animation-delay: 0.2s;
	background: #4ade80;
}

.dot:nth-child(3) {
	animation-delay: 0.4s;
	background: #3b82f6;
}

@keyframes bounce {
	to { transform: translateY(-6px); }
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

.identity-filter-bar {
	width: 100%;
	background: transparent;
	padding: 12px 0 4px;
	white-space: nowrap;
}

.filter-items {
	display: inline-flex;
	padding: 0 16px;
	gap: 10px;
}

.filter-tag {
	padding: 6px 16px;
	background: rgba(255, 255, 255, 0.05);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 99px;
	transition: all 0.3s ease;
}

.filter-tag.active {
	background: #CCFF00;
	border-color: #CCFF00;
	box-shadow: 0 0 10px rgba(204, 255, 0, 0.3);
}

.filter-tag-text {
	font-size: 11px;
	color: #94a3b8;
	font-weight: 600;
}

.filter-tag.active .filter-tag-text {
	color: #050505;
	font-weight: 800;
}

.guest-container {
	width: 100%;
}

.load-more-hint {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 24px 0 40px;
	gap: 12px;
}

.load-more-text {
	font-size: 11px;
	color: #6b7280;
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

.fab-btn {
	position: fixed;
	bottom: calc(var(--window-bottom) + 100px);
	right: 20px;
	width: 50px;
	height: 50px;
	background: #CCFF00;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4px 15px rgba(204, 255, 0, 0.3);
	z-index: 2000;
	pointer-events: auto;
	transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fab-btn:active {
	transform: scale(0.9);
}

.fab-icon {
	font-size: 30px;
	color: #000;
	font-weight: 400; /* Thin plus */
	margin-top: -2px;
}
</style>

