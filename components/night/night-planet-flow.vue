<template>
	<view class="night-planet-flow">
		<night-planet-flow-header 
			:active-tab="activeTab" 
			:is-single="isSingle"
			@update:activeTab="activeTab = $event"
			@toggle-layout="isSingle = !isSingle"
		/>
		
		<!-- Tab 0: Dynamics Flow -->
		<night-planet-dynamics-tab 
			v-if="activeTab === 0" 
			:is-single="isSingle"
			ref="dynamicsTab"
		/>
		
		<!-- Tab 1: Guest Pool -->
		<night-planet-guests-tab 
			v-else-if="activeTab === 1" 
			:is-single="isSingle"
			ref="guestsTab"
		/>
		
		<!-- Tab 2: BP Pool -->
		<night-planet-products-tab 
			v-else-if="activeTab === 2"
			ref="productsTab"
		/>

		<!-- Publish Button FAB -->
		<view class="fab-btn" @click="goToPublish">
			<text class="fab-icon">+</text>
		</view>
	</view>
</template>

<script>
import NightPlanetFlowHeader from '@/components/night/night-planet-flow-header.vue'
import NightPlanetDynamicsTab from '@/components/night/night-planet-dynamics-tab.vue'
import NightPlanetGuestsTab from '@/components/night/night-planet-guests-tab.vue'
import NightPlanetProductsTab from '@/components/night/night-planet-products-tab.vue'

export default {
	name: 'NightPlanetFlow',
	components: {
		NightPlanetFlowHeader,
		NightPlanetDynamicsTab,
		NightPlanetGuestsTab,
		NightPlanetProductsTab
	},
	data() {
		return {
			activeTab: 0,
			isSingle: false
		}
	},
	created() {
		// Listen for tab switch event
		uni.$on('switchPlanetTab', this.handleTabSwitch)
	},
	beforeDestroy() {
		uni.$off('switchPlanetTab', this.handleTabSwitch)
	},
	methods: {
		handleTabSwitch(tabIndex) {
			this.activeTab = tabIndex
		},
		goToPublish() {
			uni.navigateTo({
				url: '/pages/publish-dynamic/index'
			})
		},
		// Universal entry for "load more" triggered by page scroll
		onReachBottomTrigger() {
			if (this.activeTab === 1 && this.$refs.guestsTab) {
				this.$refs.guestsTab.loadMoreGuests()
			}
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
