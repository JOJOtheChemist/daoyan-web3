<template>
	<view class="night-planet-flow">
		<night-planet-flow-header 
			:active-tab="activeTab" 
			:is-single="isSingle"
			@update:activeTab="activeTab = $event"
			@toggle-layout="isSingle = !isSingle"
		/>
		
		<!-- Double Column Masonry -->
		<night-planet-flow-masonry v-if="!isSingle">
			<template slot="col-0">
				<view v-for="(item, index) in leftColumnItems" :key="item.id">
					<night-planet-flow-card-event v-if="item.type === 'event'" :item="item" />
					<night-planet-flow-card-review v-if="item.type === 'review'" :item="item" />
				</view>
			</template>
			<template slot="col-1">
				<view v-for="(item, index) in rightColumnItems" :key="item.id">
					<night-planet-flow-card-event v-if="item.type === 'event'" :item="item" />
					<night-planet-flow-card-review v-if="item.type === 'review'" :item="item" />
				</view>
			</template>
		</night-planet-flow-masonry>

		<!-- Single Column List -->
		<view class="single-column-list" v-else>
			<view v-for="(item, index) in items" :key="item.id">
				<night-planet-flow-card-event v-if="item.type === 'event'" :item="item" :is-large="true" />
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
	</view>
</template>

<script>
import NightPlanetFlowHeader from '@/components/night/NightPlanetFlowHeader.vue'
import NightPlanetFlowMasonry from '@/components/night/NightPlanetFlowMasonry.vue'
import NightPlanetFlowCardEvent from '@/components/night/NightPlanetFlowCardEvent.vue'
import NightPlanetFlowCardReview from '@/components/night/NightPlanetFlowCardReview.vue'

export default {
	name: 'NightPlanetFlow',
	components: {
		NightPlanetFlowHeader,
		NightPlanetFlowMasonry,
		NightPlanetFlowCardEvent,
		NightPlanetFlowCardReview
	},
	data() {
		return {
			activeTab: 0,
			isSingle: false,
			items: [
				{
					id: 1,
					type: 'event',
					title: '2025 AI 创作者狂欢节',
					image: 'https://images.unsplash.com/photo-1540575467063-178a5093dfca?q=80&w=400',
					tag: '🔥 仅剩3席',
					tagColor: 'rgba(239, 68, 68, 0.8)',
					date: '12.24',
					location: '上海',
					priceInfo: '积分抵扣',
					btnText: '报名',
					isHot: true
				},
				{
					id: 2,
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
					id: 3,
					type: 'review',
					userName: 'Sara 酱',
					userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara',
					topImage: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=400',
					content: '和团队一起拿了黑客松的二等奖，太激动了！感谢主办方🏆',
					time: '2天前',
					likes: '128'
				},
				{
					id: 4,
					type: 'event',
					title: 'Agent 开发入门训练营',
					image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=400',
					tag: '新课上线',
					tagColor: 'rgba(99, 102, 241, 0.8)',
					date: '随到随学',
					location: '线上',
					priceInfo: '¥199 / 免费',
					btnText: '试看',
					isHot: false
				},
				{
					id: 5,
					type: 'review',
					userName: 'JackMa',
					userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
					content: 'Sora 的生成效果确实震撼，现场演示环节学到了很多 prompt 技巧。',
					linkedEvent: {
						name: 'Sora 技术研讨会',
						thumb: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=60&w=100',
						date: '2024.10'
					}
				},
				{
					id: 6,
					type: 'event',
					title: 'Design Week 设计周游览',
					image: 'https://images.unsplash.com/photo-1505373877841-8d43a716668d?q=80&w=400',
					tag: '官方推荐',
					tagColor: 'rgba(16, 185, 129, 0.8)',
					date: '01.05',
					location: '北京',
					priceInfo: '需 50 积分',
					btnText: '兑票',
					isHot: true
				}
			]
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
	background-color: #050505;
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
</style>
