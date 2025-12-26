<template>
	<view class="night-party-container">
        <!-- Force Rebuild -->
		
		<view class="main-content">
            <!-- 1. Hero / Header Area -->
			<NightGridHero />
		
            <!-- 1.1 Now Selling (Overlap) -->
            <NightNowSellingSection />
            <NightComments />

            <view class="content-wrapper">
                <!-- 2. Past Guests (Scrolling) -->
                <NightPastGuests />
                <NightMentorsSection />

			    <NightEcosystem />
				<NightProductsSection />
				<NightCoursesSection />
				<NightCoreTeamSection />
				<NightMembersSection />
            </view>
		</view>
		
		<NightBottomBar :activeTab="0" />
	</view>
</template>

<script>
	import NightFloatPoints from '@/components/night/NightFloatPoints.vue'
	import NightGridHero from '@/components/night/NightGridHero.vue'
	import NightNowSellingSection from '@/components/night/NightNowSellingSection.vue'
	import NightComments from '@/components/night/NightComments.vue'
	import NightPastGuests from '@/components/night/NightPastGuests.vue'

	import NightEcosystem from '@/components/night/NightEcosystem.vue'
	import NightProductsSection from '@/components/night/NightProductsSection.vue'
	import NightCoursesSection from '@/components/night/NightCoursesSection.vue'
	import NightMentorsSection from '@/components/night/NightMentorsSection.vue'
	import NightCoreTeamSection from '@/components/night/NightCoreTeamSection.vue'
	import NightMembersSection from '@/components/night/NightMembersSection.vue'
	import NightBottomBar from '@/components/night/NightBottomBar.vue'

	export default {
		components: {
			NightFloatPoints,
			NightGridHero,
            NightNowSellingSection,
            NightComments,
            NightPastGuests,

			NightEcosystem,
			NightProductsSection,
			NightCoursesSection,
			NightMentorsSection,
			NightCoreTeamSection,
			NightMembersSection,
			NightBottomBar
		},
		data() {
			return {
				
			}
		},
		onShow() {
			uni.hideTabBar()
		}
	}
</script>

<style>
	/* Page global styles */
	page {
		background-color: #050505;
		font-family: 'Outfit', -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
		color: #F1F1F1;
	}
	
	.night-party-container {
		min-height: 100vh;
		position: relative;
        padding-bottom: 100px;
	}
	
	.main-content {
		padding: 0; /* Full width for Hero */
		max-width: 100%; /* Ensure full width */
		margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 0; /* Handle gap in components or wrapper */
	}
    
    .content-wrapper {
        padding: 0 16px;
        display: flex;
        flex-direction: column;
        gap: 24px;
    }
    
    /* Global utility for hiding scrollbar */
    ::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
    }
</style>
