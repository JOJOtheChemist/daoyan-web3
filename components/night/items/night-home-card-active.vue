<template>
	<view class="activity-card" :class="{ 'card-list-mode': isList, 'full-width': fullWidth }" @click="$emit('click')">
		<view class="activity-img-wrap" :class="'activity-bg-' + ((index % 4) + 1)">
			<image v-if="item.cover_image" :src="item.cover_image" class="activity-cover" mode="aspectFill"></image>
			<view class="status-badge" :class="{'bg-lime': isFree}">
				{{ statusText }}
			</view>
		</view>
		<view class="activity-info">
			<view>
				<text class="activity-title">{{ item.title }}</text>
				<text class="date">{{ dateText }}</text>
			</view>
			<view class="price-row">
				<text class="price" :class="{'text-lime': isFree}">
					{{ priceText }}
				</text>
				<button class="btn-action btn-lime">
					{{ actionText }}
				</button>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightHomeCardActive',
	props: {
		item: { type: Object, required: true },
		index: { type: Number, default: 0 },
		isList: { type: Boolean, default: false },
		fullWidth: { type: Boolean, default: false }
	},
	computed: {
		isFree() {
			return this.item.price === 0
		},
		statusText() {
			if (this.item.status === 2) return '已售罄'
			return '报名中'
		},
		dateText() {
			if (!this.item.start_date) return ''
			const date = new Date(this.item.start_date)
			const mm = date.getMonth() + 1
			const dd = date.getDate()
			const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
			return `${mm}.${dd} ${week}`
		},
		priceText() {
			if (this.isFree) return '免费'
			return `${this.item.currency === 'POINTS' ? '' : '¥'}${this.item.price}${this.item.currency === 'POINTS' ? ' 积分' : ''}`
		},
		actionText() {
			if (this.item.status === 2) return '已售罄'
			return this.isFree ? '立刻报名' : '立刻抢购'
		}
	}
}
</script>

<style scoped>
.activity-card {
	width: 260px;
	min-width: 260px;
	height: 240px;
	background-color: #121212;
	border-radius: 28px;
	padding: 4px;
	margin-right: 16px;
	display: inline-flex;
	flex-direction: column;
	border: 1px solid rgba(255, 255, 255, 0.05);
	flex-shrink: 0; 
	box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.activity-card.full-width {
	width: 100% !important;
	min-width: 0 !important;
	margin-right: 0 !important;
	height: auto !important;
	display: flex !important;
	box-sizing: border-box;
}

.activity-card.full-width .activity-img-wrap {
	height: 200px;
}

.card-list-mode {
	width: 100%;
	min-width: 0;
	margin-right: 0;
	display: flex;
}

.activity-img-wrap {
	width: 100%;
	height: 128px;
	position: relative;
	border-radius: 24px;
	overflow: hidden;
}

.activity-cover {
	width: 100%;
	height: 100%;
	position: absolute;
	top: 0;
	left: 0;
	z-index: 0;
}

.activity-bg-1 { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
.activity-bg-2 { background: linear-gradient(135deg, #30cfd0 0%, #330867 100%); }
.activity-bg-3 { background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); }
.activity-bg-4 { background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%); }

.status-badge {
	position: absolute;
	top: 8px;
	right: 8px;
	background: rgba(0, 0, 0, 0.6);
	backdrop-filter: blur(4px);
	color: white;
	font-size: 10px;
	padding: 4px 8px;
	border-radius: 999px;
}
.bg-lime { background-color: #CCFF00; color: #050505; font-weight: 700; }

.activity-info {
	padding: 16px;
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
}

.activity-title {
	font-size: 16px;
	font-weight: 700;
	color: #F1F1F1;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	text-overflow: ellipsis;
	line-height: 1.3;
}

.date {
	font-size: 11px;
	color: #6b7280;
	margin-top: 4px;
	display: block;
}

.price-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
	margin-top: 8px;
}

.price {
	font-size: 18px;
	font-weight: 900;
	color: #F1F1F1;
}
.text-lime { color: #CCFF00; }

.btn-action {
	background-color: #1E1E1E;
	color: white;
	padding: 4px 12px;
	border-radius: 999px;
	font-size: 11px;
	font-weight: 700;
	border: 1px solid rgba(255,255,255,0.1);
	margin: 0;
	line-height: 20px;
}

.btn-lime {
	background-color: #CCFF00 !important;
	color: #050505 !important;
	border: none !important;
}
</style>
