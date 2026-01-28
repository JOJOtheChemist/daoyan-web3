<template>
	<view class="guests-tab">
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
			<ecosystem-guest-grid v-if="!isSingle" :guests="filteredGuestList" :loading="guestLoading" />
			<!-- Single-column list -->
			<ecosystem-guest-list v-else :guests="filteredGuestList" :loading="guestLoading" />
			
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
	</view>
</template>

<script>
import EcosystemGuestGrid from '@/components/ecosystem/ecosystem-guest-grid.vue'
import EcosystemGuestList from '@/components/ecosystem/ecosystem-guest-list.vue'

export default {
	name: 'EcosystemPlanetGuestsTab',
	components: {
		EcosystemGuestGrid,
		EcosystemGuestList
	},
	props: {
		isSingle: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			guestList: [],
			guestLoading: false,
			selectedIdentity: '全部',
			guestPage: 0,
			guestPageSize: 30,
			guestTotal: 0,
			loadingMore: false
		}
	},
	created() {
		this.loadGuests()
	},
	methods: {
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
		}
	},
	computed: {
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
.guests-tab {
	width: 100%;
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
	background: #F9C830;
	border-color: #F9C830;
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
