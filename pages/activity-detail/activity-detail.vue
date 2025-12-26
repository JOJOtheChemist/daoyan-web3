<template>
	<view class="page-container">
		<EventHero />
		
		<view class="content-layer">
			<EventInfo />
			<SpeakerScroll />
			<RegistrationStats />
			<PromoCard />
			<EventDetails />
		</view>
		
		<BottomDock @register="showTicketSheet" />
		<TicketSheet :visible="ticketSheetVisible" @close="hideTicketSheet" />
	</view>
</template>

<script>
import EventHero from '@/components/event-detail/EventHero.vue'
import EventInfo from '@/components/event-detail/EventInfo.vue'
import SpeakerScroll from '@/components/event-detail/SpeakerScroll.vue'
import RegistrationStats from '@/components/event-detail/RegistrationStats.vue'
import PromoCard from '@/components/event-detail/PromoCard.vue'
import EventDetails from '@/components/event-detail/EventDetails.vue'
import BottomDock from '@/components/event-detail/BottomDock.vue'
import TicketSheet from '@/components/event-detail/TicketSheet.vue'

export default {
	components: {
		EventHero,
		EventInfo,
		SpeakerScroll,
		RegistrationStats,
		PromoCard,
		EventDetails,
		BottomDock,
		TicketSheet
	},
	data() {
		return {
			ticketSheetVisible: false
		};
	},
	methods: {
		showTicketSheet() {
			this.ticketSheetVisible = true;
		},
		hideTicketSheet() {
			this.ticketSheetVisible = false;
		}
	}
}
</script>

<style scoped>
.page-container {
	min-height: 100vh;
	background: #F3F4F8;
	padding-bottom: 240rpx;
	overflow-x: hidden;
}

.content-layer {
	margin-top: -160rpx;
	padding: 0 32rpx;
	position: relative;
	z-index: 5;
}
</style>
