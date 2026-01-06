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
			<view class="price-info" v-if="!activity.is_registered">
				<text class="dock-price">{{ formatPrice(activity) }}</text>
			</view>
			<button 
				class="btn-main" 
				:class="{ 
					'btn-registered': activity.is_registered,
					'btn-ended': activity.status === 3,
					'btn-soldout': activity.status === 2
				}" 
				@tap="onRegister" 
				:disabled="activity.status !== 1 || activity.is_registered">
				<span class="btn-text">{{ formatAction(activity) }}</span>
				<text class="btn-arrow" v-if="activity.status === 1 && !activity.is_registered">→</text>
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
			if (this.activity.status === 1 && !this.activity.is_registered) {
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
			if (item.is_registered) return '已经报名'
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

/* 已报名状态 - 精美渐变边框 */
.btn-registered {
	background: transparent;
	color: #DDD6FE;
	border: 2px solid transparent;
	background-image: 
		linear-gradient(rgba(40, 45, 30, 0.8), rgba(30, 40, 50, 0.8)),
		linear-gradient(135deg, #CCFF00 0%, #3A41C6 50%, #6C5DD3 100%);
	background-origin: border-box;
	background-clip: padding-box, border-box;
	position: relative;
	overflow: hidden;
}

.btn-registered::before {
	content: '';
	position: absolute;
	top: 0;
	left: -100%;
	width: 100%;
	height: 100%;
	background: linear-gradient(90deg, transparent, rgba(204, 255, 0, 0.1), transparent);
	animation: shimmer 3s infinite;
}

@keyframes shimmer {
	0% {
		left: -100%;
	}
	100% {
		left: 100%;
	}
}

.btn-registered:active {
	opacity: 1;
	transform: scale(1);
}

/* 已结束状态 */
.btn-ended {
	background: rgba(100, 100, 100, 0.2);
	color: #94a3b8;
	border: 1px solid rgba(255, 255, 255, 0.1);
	cursor: not-allowed;
}

.btn-ended:active {
	opacity: 1;
	transform: scale(1);
}

/* 已售罄状态 */
.btn-soldout {
	background: rgba(255, 107, 107, 0.1);
	color: #FF6B6B;
	border: 1px solid rgba(255, 107, 107, 0.3);
	cursor: not-allowed;
}

.btn-soldout:active {
	opacity: 1;
	transform: scale(1);
}

.btn-text {
	position: relative;
	z-index: 2;
}

.btn-arrow {
	font-size: 30rpx;
	font-weight: 900;
	position: relative;
	z-index: 2;
}
</style>
