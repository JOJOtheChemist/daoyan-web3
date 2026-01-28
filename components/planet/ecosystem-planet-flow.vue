<template>
	<view class="ecosystem-planet-flow">
		<ecosystem-planet-flow-header 
			:active-tab="activeTab" 
			:is-single="isSingle"
			@update:activeTab="activeTab = $event"
			@toggle-layout="isSingle = !isSingle"
		/>
		
		<!-- Tab 0: Dynamics Flow -->
		<ecosystem-planet-dynamics-tab 
			v-if="activeTab === 0" 
			:is-single="isSingle"
			ref="dynamicsTab"
		/>
		
		<!-- Tab 1: Guest Pool -->
		<ecosystem-planet-guests-tab 
			v-else-if="activeTab === 1" 
			:is-single="isSingle"
			ref="guestsTab"
		/>
		
		<!-- Tab 2: BP Pool -->
		<ecosystem-planet-products-tab 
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
import EcosystemPlanetFlowHeader from '@/components/planet/ecosystem-planet-flow-header.vue'
import EcosystemPlanetDynamicsTab from '@/components/planet/ecosystem-planet-dynamics-tab.vue'
import EcosystemPlanetGuestsTab from '@/components/planet/ecosystem-planet-guests-tab.vue'
import EcosystemPlanetProductsTab from '@/components/planet/ecosystem-planet-products-tab.vue'

export default {
	name: 'EcosystemPlanetFlow',
	components: {
		EcosystemPlanetFlowHeader,
		EcosystemPlanetDynamicsTab,
		EcosystemPlanetGuestsTab,
		EcosystemPlanetProductsTab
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
.ecosystem-planet-flow {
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
	background: #F9C830;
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
