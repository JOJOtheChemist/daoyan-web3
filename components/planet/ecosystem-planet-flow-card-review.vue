<template>
	<view class="review-card" @click="handleClick">
		<!-- Header for cards without image -->
		<view class="user-header-wrap" v-if="!item.topImage">
			<ecosystem-item-user 
				:avatar="item.userAvatar" 
				:name="item.userName" 
				:time="item.time"
				:user-id="item.userId"
			/>
		</view>
		
		<!-- Optional Top Image -->
		<image 
			v-if="item.topImage" 
			:src="item.topImage" 
			:mode="'aspectFill'" 
			class="top-img"
			:class="{ 'is-large-img': isLarge }"
		></image>
		
		<!-- Main Content -->
		<view class="content-box">
			<view class="quote-row" v-if="!item.topImage">
				<text class="quote-mark">“</text>
				<text class="review-text">{{ item.content }}</text>
			</view>
			<text v-else class="review-text-simple">{{ item.content }}</text>
		</view>
		
		<!-- Footer (Show user only if it wasn't shown at the top) -->
		<ecosystem-item-footer 
			:user-avatar="item.userAvatar"
			:user-name="item.userName"
			:user-id="item.userId"
			:show-user="!!item.topImage"
			:time="item.time"
			:likes="item.likes"
			@like="handleLike"
		/>
		
		<!-- Linked Event Reference -->
		<ecosystem-item-linked-event 
			v-if="item.linkedEvent"
			:thumb="item.linkedEvent.thumb"
			:name="item.linkedEvent.name"
			:date="item.linkedEvent.date"
		/>
	</view>
</template>

<script>
import EcosystemItemUser from '@/components/ecosystem/items/ecosystem-item-user.vue';
import EcosystemItemFooter from '@/components/ecosystem/items/ecosystem-item-footer.vue';
import EcosystemItemLinkedEvent from '@/components/ecosystem/items/ecosystem-item-linked-event.vue';

export default {
	name: 'EcosystemPlanetFlowCardReview',
	components: {
		EcosystemItemUser,
		EcosystemItemFooter,
		EcosystemItemLinkedEvent
	},
	props: {
		item: {
			type: Object,
			required: true
		},
		isLarge: {
			type: Boolean,
			default: false
		}
	},
	methods: {
		handleClick() {
			uni.navigateTo({
				url: '/pages/planet-detail/index?id=' + this.item.id
			})
		},
		handleLike(e) {
			console.log('Card Liked:', this.item.id, e);
			// In a real app, we'd sync this with our data store or parent
		}
	}
}
</script>

<style scoped>
.review-card {
	background: #121212;
	border-radius: 20px;
	overflow: hidden;
	margin-bottom: 12px;
	border: 1px solid rgba(255, 255, 255, 0.05);
	break-inside: avoid;
}

.user-header-wrap {
	padding: 10px 12px 0;
}

.top-img {
	width: 100%;
	height: 320rpx; /* Fixed height to avoid long images */
	display: block;
}

.is-large-img {
	height: 400rpx; /* Larger but still limited */
}

.content-box {
	padding: 8px 12px;
}

.quote-row {
	display: flex;
	gap: 4px;
}

.quote-mark {
	color: #334155;
	font-size: 20px;
	line-height: 1;
	font-family: serif;
}

.review-text {
	font-size: 13px;
	font-weight: 600;
	color: #E2E8F0;
	line-height: 1.3;
}

.review-text-simple {
	font-size: 12px;
	color: #CBD5E1;
	line-height: 1.3;
}
</style>
