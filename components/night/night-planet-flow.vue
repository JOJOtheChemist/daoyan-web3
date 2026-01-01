<template>
	<view class="night-planet-flow">
		<night-planet-flow-header 
			:active-tab="activeTab" 
			:is-single="isSingle"
			@update:activeTab="activeTab = $event"
			@toggle-layout="isSingle = !isSingle"
		/>
		
		<!-- Guest Pool (activeTab 4) -->
		<template v-if="activeTab === 4">
			<!-- Multi-column grid -->
			<night-guest-grid v-if="!isSingle" :guests="guestList" :loading="guestLoading" />
			<!-- Single-column list -->
			<night-guest-list v-else :guests="guestList" :loading="guestLoading" />
		</template>
		
		<!-- BP Pool (activeTab 3) - Placeholder -->
		<view v-else-if="activeTab === 3" class="placeholder-view">
			<text class="placeholder-text">BP库 即将上线</text>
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
			guestLoading: false
		}
	},
	watch: {
		activeTab(newTab) {
			if (newTab === 4 && this.guestList.length === 0) {
				this.loadGuests()
			}
		}
	},
	created() {
		this.loadData()
	},
	methods: {
		async loadData() {
			const db = uniCloud.database()
			
			// Mock Reviews (retain some flavor)
			const mockReviews = [
				{
					id: 'review-1',
					type: 'review',
					userName: 'Felix.D',
					userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
					content: '这次路演真的干货满满，特别是下半场的圆桌，认识了好多独立开发者！',
					linkedEvent: {
						name: 'AIGC 孵化路演',
						thumb: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?q=60&w=100',
						date: '2024.11'
					}
				},
				{
					id: 'review-2',
					type: 'review',
					userName: 'JackMa',
					userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
					content: 'Sora 的生成效果确实震撼，现场演示环节学到了很多 prompt 技巧。',
					linkedEvent: {
						name: 'Sora 技术研讨会',
						thumb: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=60&w=100',
						date: '2024.10'
					}
				}
			]

			try {
				// Fetch Activities
				const activitiesRes = await db.collection('activities').where('status == 1').limit(10).get()
				const activities = activitiesRes.result.data.map(item => ({
					id: item._id,
					type: 'event',
					title: item.title,
					image: item.cover_image,
					tag: item.tags && item.tags.length > 0 ? item.tags[0] : 'Event',
					tagColor: 'rgba(16, 185, 129, 0.8)',
					date: new Date(item.start_date).toLocaleDateString(),
					location: item.location ? item.location.name : '线上',
					priceInfo: item.price > 0 ? `¥${item.price}` : '免费',
					btnText: '报名',
					isHot: item.tags && item.tags.includes('Hot')
				}))

				// Fetch Courses
				const coursesRes = await db.collection('courses').limit(10).get()
				const courses = coursesRes.result.data.map(item => ({
					id: item._id,
					type: 'course',
					title: item.title,
					image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=400', // Default or need a cover field in schema? Schema has cover_style but not image URL. I'll use a placeholder or derived image.
					// Actually schema has cover_style. Let's use a random image for now if not present, or map cover_style to something. 
					// Wait, the seed data had nice images for courses? No, seed data had cover_style. 
					// Using a placeholder for now consistent with the design.
					tag: '课程',
					tagColor: 'rgba(99, 102, 241, 0.8)',
					date: '随到随学',
					location: '线上',
					priceInfo: item.price_text || (item.price_value > 0 ? `¥${item.price_value}` : '免费'),
					btnText: item.action_text || '学习',
					isHot: false,
					// Custom fields for course
					description: item.description
				}))

				// Merge and Shuffle
				this.items = [...courses, ...activities, ...mockReviews].sort(() => Math.random() - 0.5)
				
			} catch (e) {
				console.error('Failed to load planet flow data:', e)
			}
		},
		async loadGuests() {
			this.guestLoading = true
			try {
				const db = uniCloud.database()
				const res = await db.collection('guest_profiles')
					.limit(50)
					.get()
				
				this.guestList = res.result.data
				console.log('Loaded guests:', this.guestList.length)
			} catch (e) {
				console.error('Failed to load guests:', e)
			} finally {
				this.guestLoading = false
			}
		}
	},
	computed: {
		leftColumnItems() {
			return this.items.filter((_, index) => index % 2 === 0)
		},
		rightColumnItems() {
			return this.items.filter((_, index) => index % 2 !== 0)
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

</style>
