<template>
	<view class="xlab-container">
		<XlabHero />
		<XlabBubbles />
		<XlabBigShots />
		<XlabProducts />
		<XlabVip />
		<XlabGuests />
		<XlabTeam />
		<XlabCourses />
		<XlabBottomNav />
	</view>
</template>

<script>
	import XlabHero from '@/components/xlab/XlabHero.vue'
	import XlabBubbles from '@/components/xlab/XlabBubbles.vue'
	import XlabProducts from '@/components/xlab/XlabProducts.vue'
	import XlabVip from '@/components/xlab/XlabVip.vue'
	import XlabGuests from '@/components/xlab/XlabGuests.vue'
	import XlabBigShots from '@/components/xlab/XlabBigShots.vue'
	import XlabTeam from '@/components/xlab/XlabTeam.vue'
	import XlabCourses from '@/components/xlab/XlabCourses.vue'
	import XlabBottomNav from '@/components/xlab/XlabBottomNav.vue'

	// Re-trigger build v2
	export default {
		components: {
			XlabHero,
			XlabBubbles,
			XlabProducts,
			XlabVip,
			XlabGuests,
			XlabBigShots,
			XlabTeam,
			XlabCourses,
			XlabBottomNav
		},
		data() {
			return {
				
			}
		}
	}
</script>

<style>
	/* Global styles for this page */
	page {
		background-color: #f8fafc;
		font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
		color: #1e293b;
	}
	
	.xlab-container {
		padding-bottom: 100px; /* Space for bottom nav */
		max-width: 100%;
		overflow-x: hidden;
	}
    
    /* Utility to hide scrollbar if used anywhere else not scoped */
    .scroll-hide ::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
    }
</style>
