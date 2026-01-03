<template>
	<view class="event-card" @click="handleClick">
		<night-item-image-cover 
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
				<button class="btn-join" :class="{ 'btn-neon': item.isHot }">
					{{ item.btnText || '报名' }}
				</button>
			</view>
		</view>
	</view>
</template>

<script>
import NightItemImageCover from '@/components/night/items/night-item-image-cover.vue';

export default {
	name: 'NightPlanetFlowCardEvent',
	components: {
		NightItemImageCover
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
	color: #CCFF00;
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
	background: #CCFF00;
	color: #050505;
	border: none;
	box-shadow: 0 0 10px rgba(204, 255, 0, 0.3);
}
</style>
