<template>
	<view class="dynamics-tab">
		<!-- DEBUG INFO -->
		<view v-if="items.length === 0" style="padding: 20px; text-align: center; color: #ff4d4d; font-size: 12px;">
			[Debug] Items: {{ items.length }} | Error: {{ errorMsg || 'None' }}
			<br/>Please check 'Verify DB' page if count is 0.
		</view>

		<!-- Double Column Masonry -->
		<ecosystem-planet-flow-masonry v-if="!isSingle">
			<template slot="col-0">
				<view v-for="(item, index) in leftColumnItems" :key="item.id">
					<ecosystem-planet-flow-card-event v-if="item.type === 'event' || item.type === 'course'" :item="item" />
					<ecosystem-planet-flow-card-review v-if="item.type === 'review'" :item="item" />
				</view>
			</template>
			<template slot="col-1">
				<view v-for="(item, index) in rightColumnItems" :key="item.id">
					<ecosystem-planet-flow-card-event v-if="item.type === 'event' || item.type === 'course'" :item="item" />
					<ecosystem-planet-flow-card-review v-if="item.type === 'review'" :item="item" />
				</view>
			</template>
		</ecosystem-planet-flow-masonry>

		<!-- Single Column List -->
		<view class="single-column-list" v-else>
			<view v-for="(item, index) in items" :key="item.id">
				<ecosystem-planet-flow-card-event v-if="item.type === 'event' || item.type === 'course'" :item="item" :is-large="true" />
				<ecosystem-planet-flow-card-review v-if="item.type === 'review'" :item="item" :is-large="true" />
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
	</view>
</template>

<script>
import EcosystemPlanetFlowMasonry from '@/components/planet/ecosystem-planet-flow-masonry.vue'
import EcosystemPlanetFlowCardEvent from '@/components/planet/ecosystem-planet-flow-card-event.vue'
import EcosystemPlanetFlowCardReview from '@/components/planet/ecosystem-planet-flow-card-review.vue'

export default {
	name: 'EcosystemPlanetDynamicsTab',
	components: {
		EcosystemPlanetFlowMasonry,
		EcosystemPlanetFlowCardEvent,
		EcosystemPlanetFlowCardReview
	},
	props: {
		isSingle: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			items: [],
			errorMsg: ''
		}
	},
	created() {
		this.loadData()
		// Listen for refresh triggers
		uni.$on('refreshDynamics', this.loadData)
	},
	beforeDestroy() {
		uni.$off('refreshDynamics', this.loadData)
	},
	methods: {
		async loadData() {
			const db = uniCloud.database()
			const appMain = uniCloud.importObject('app-main')
			
			try {
				// Load dynamics and activity reviews in parallel
				const [dynamicsRes, reviewsRes] = await Promise.all([
					// Fetch dynamics using JQL Join (This part seems fine with guest_profiles permissions)
					db.collection('dynamics,guest_profiles,activities')
						.field('content, images, likes, created_at, guest_id{name, title, avatar}, linked_event_id{title, cover_image, start_date}')
						.orderBy('_id desc')
						.limit(20)
						.get(),
					
					// Fetch latest activity reviews via Cloud Function to bypass permission issues
					appMain.getLatestReviews({
						page: 1,
						page_size: 10
					})
				])
				
				// Map dynamics
				const dynamics = dynamicsRes.result.data.map(item => {
					const author = item.guest_id && item.guest_id[0] ? item.guest_id[0] : {}
					const event = item.linked_event_id && item.linked_event_id[0] ? item.linked_event_id[0] : null
					
					const doc = {
						id: item._id,
						type: 'review', // Originally 'review' type for dynamics? Keeping as is.
						userId: author._id,
						userName: author.name || '神秘嘉宾',
						title: author.title || '',
						userAvatar: author.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest',
						content: item.content,
						topImage: item.images && item.images.length > 0 ? item.images[0] : null,
						images: item.images || [],
						likes: item.likes || 0,
						time: this.formatTime(item.created_at),
						created_at: item.created_at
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

				// Map activity reviews from Cloud Function result
				let reviews = []
				if (reviewsRes.code === 0 && reviewsRes.data.reviews) {
					reviews = reviewsRes.data.reviews.map(item => {
						// Data is already populated by cloud function
						const user = item.user_info || {}
						const guest = item.guest_info
						const activity = item.activity_info
						
						// Priority: Guest Profile Name > User Nickname > 'Unknown'
						const displayName = guest ? guest.name : (user.nickname || '用户')
						const displayAvatar = guest ? (guest.avatar || '') : (user.avatar_file?.url || user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + item.user_id)
						const displayTitle = guest ? guest.title : ''
						
						const doc = {
							id: item._id,
							type: 'review',
							userId: item.user_id,
							userName: displayName,
							title: displayTitle,
							userAvatar: displayAvatar,
							content: item.review_text || '',
							topImage: item.images && item.images.length > 0 ? item.images[0] : null,
							images: item.images || [],
							likes: item.helpful_count || 0,
							time: this.formatTime(item.created_at),
							created_at: item.created_at,
							rating: item.rating
						}
						
						if (activity) {
							doc.linkedEvent = {
								name: activity.title || activity.name,
								thumb: activity.cover_image || activity.poster_url,
								date: this.formatEventDate(activity.start_time)
							}
						}
						
						return doc
					})
				}

				// Merge and sort by created_at
				const allItems = [...dynamics, ...reviews].sort((a, b) => {
					const timeA = a.created_at ? new Date(a.created_at).getTime() : 0
					const timeB = b.created_at ? new Date(b.created_at).getTime() : 0
					return timeB - timeA
				})

				this.items = allItems
				this.errorMsg = ''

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
				// If it's a Date object
				if (timestamp instanceof Date) {
					ts = timestamp.getTime()
				}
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
.dynamics-tab {
	width: 100%;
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
	background: #F9C830;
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
</style>
