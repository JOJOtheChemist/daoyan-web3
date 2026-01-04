<template>
	<view class="bottom-dock" v-if="activity">
		<!-- Left: Stats -->
		<view class="stats-group">
			<view class="stat-item">
				<text class="stat-label">浏览</text>
				<text class="stat-num">{{ formatCount(activity.total_views) }}</text>
			</view>
			<button class="stat-item share-btn" open-type="share">
				<text class="stat-label">转发</text>
				<text class="stat-num">{{ formatCount(activity.share_views) }}</text>
			</button>
		</view>

		<!-- Right: Action -->
		<view class="action-group">
			<view class="price-info">
				<text class="dock-price">{{ formatPrice(activity) }}</text>
			</view>
			<button class="btn-main" @tap="onRegister" :disabled="activity.status !== 1">
				{{ formatAction(activity) }}
				<text class="btn-arrow" v-if="activity.status === 1">→</text>
			</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'BottomDock',
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},
	methods: {
		onRegister() {
			if (this.activity.status === 1) {
				this.$emit('register');
			}
		},
		formatPrice(item) {
			if (!item) return ''
			if (item.price === 0) return '免费'
			return `${item.currency === 'POINTS' ? '' : '¥'}${item.price}${item.currency === 'POINTS' ? ' 积分' : ''}`
		},
		formatAction(item) {
			if (!item) return ''
			if (item.status === 3) return '已结束'
			if (item.status === 2) return '已售罄'
			return item.price === 0 ? '立即报名' : '抢购门票'
		},
		formatCount(num) {
			if (!num) return '0'
			if (num > 999) return '999+'
			return num.toString()
		}
	}
}
</script>

<style scoped>
.bottom-dock {
	position: fixed;
	bottom: 48rpx;
	left: 32rpx;
	right: 32rpx;
	background: rgba(18, 18, 18, 0.85); /* Slightly darker for contrast */
	backdrop-filter: blur(40rpx);
	padding: 12rpx 16rpx 12rpx 24rpx; /* Adjusted padding */
	border-radius: 198rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	z-index: 100;
	border: 1px solid rgba(255, 255, 255, 0.1);
	animation: slideUp 0.6s 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	opacity: 0;
	box-shadow: 0 10rpx 30rpx rgba(0,0,0,0.3);
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(60rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.stats-group {
	display: flex;
	gap: 24rpx;
	align-items: center;
}

.stat-item {
	display: flex;
	align-items: center;
	gap: 8rpx;
}

.share-btn {
	background: transparent;
	padding: 0;
	margin: 0;
	line-height: inherit;
	border: none;
}

.share-btn::after {
	border: none;
}

.stat-label {
	font-size: 22rpx;
	color: #94a3b8;
	margin-right: 4rpx;
}

.stat-num {
	font-size: 26rpx;
	color: #F1F1F1;
	font-weight: 600;
	font-family: 'DIN Alternate', sans-serif; /* Creating that technical number look */
}

.action-group {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.price-info {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
}

.dock-price {
	color: #CCFF00;
	font-weight: 800;
	font-size: 32rpx;
}

.btn-main {
	background: #CCFF00;
	color: #050505;
	border: none;
	height: 80rpx; /* Slightly smaller to fit */
	padding: 0 40rpx;
	border-radius: 198rpx;
	font-size: 26rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	gap: 8rpx;
	margin: 0; /* Remove default margin */
	transition: all 0.2s ease;
}

.btn-main:active {
	opacity: 0.8;
	transform: scale(0.96);
}

.btn-arrow {
	font-size: 30rpx;
	font-weight: 900;
}
</style>
