<template>
	<view class="event-card" @click="handleClick">
		<ecosystem-item-image-cover 
			:image="item.image" 
			:tag="item.tag" 
			:tag-color="item.tagColor" 
			:is-large="isLarge"
		/>
		
		<view class="info-box">
			<text class="title">{{ item.title }}</text>
			<view class="meta-row">
				<text class="date">{{ item.date }} | {{ item.location }}</text>
			</view>
			<view class="action-row">
				<text class="highlight-text">{{ item.priceInfo }}</text>
				<button class="btn-join" :class="btnClass">
					{{ item.btnText || '报名' }}
				</button>
			</view>
		</view>
	</view>
</template>

<script>
import EcosystemItemImageCover from '@/components/ecosystem/items/ecosystem-item-image-cover.vue';

export default {
	name: 'EcosystemPlanetFlowCardEvent',
	components: {
		EcosystemItemImageCover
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
	computed: {
		btnClass() {
			// 1. 已结束 -> Outlined Black/Lime
			if (this.item.tag === '已结束' || (this.item.btnText && this.item.btnText.includes('回顾'))) {
				return 'btn-outline-lime'
			}
			// 2. 进行中 (全部) -> Solid Lime (Neon)
			// Unify style: All active actions are Green
			return 'btn-neon'
		}
	},
	methods: {
		handleClick() {
			if (this.item.type === 'course') {
				uni.navigateTo({
					url: `/pages/course-detail/course-detail?id=${this.item.id}`
				})
			} else {
				// 如果是已结束活动，跳转到回顾页
				if (this.item.tag === '已结束') {
					uni.navigateTo({
						url: `/pages/event-review/index?id=${this.item.id}`
					})
				} else {
					uni.navigateTo({
						url: `/pages/activity-detail/activity-detail?id=${this.item.id}`
					})
				}
			}
		}
	}
}
</script>

<style scoped>
.event-card {
	background: #121212;
	border-radius: 20px;
	overflow: hidden;
	margin-bottom: 12px;
	border: 1px solid rgba(255, 255, 255, 0.05);
	break-inside: avoid;
}

.info-box {
	padding: 10px 12px;
}

.title {
	font-size: 14px;
	font-weight: 700;
	color: #F1F1F1;
	line-height: 1.3;
	margin-bottom: 4px;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
}

.meta-row {
	margin-bottom: 6px;
}

.date {
	font-size: 10px;
	color: #94a3b8;
}

.action-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.highlight-text {
	font-size: 11px;
	font-weight: 700;
	color: #F9C830;
}

.btn-join {
	background: #1E1E1E;
	color: #FFFFFF;
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 99px;
	font-size: 10px;
	padding: 4px 12px;
	margin: 0;
	line-height: 1.6;
}

.btn-neon {
	background: #F9C830 !important;
	color: #050505 !important;
	border: none !important;
	box-shadow: 0 0 10px rgba(204, 255, 0, 0.3);
}

.btn-outline-lime {
	background-color: #000000 !important;
	color: #F9C830 !important;
	border: 1px solid #F9C830 !important;
}
</style>
