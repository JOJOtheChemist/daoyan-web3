<template>
	<view class="bottom-dock" v-if="activity">
		<view class="dock-info">
			<text class="dock-price">{{ formatPrice(activity) }}</text>
			<text class="dock-desc">{{ formatStatusDesc(activity) }}</text>
		</view>
		<button class="btn-main" @tap="onRegister" :disabled="activity.status !== 1">
			{{ formatAction(activity) }}
			<text class="btn-arrow" v-if="activity.status === 1">→</text>
		</button>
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
		formatStatusDesc(item) {
			if (!item) return ''
			if (item.status === 3) return '活动已圆满结束'
			if (item.status === 2) return '名额已满'
			return '火热报名中'
		},
		formatAction(item) {
			if (!item) return ''
			if (item.status === 3) return '已结束'
			if (item.status === 2) return '已售罄'
			return item.price === 0 ? '立即报名' : '抢购门票'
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
	background: rgba(18, 18, 18, 0.8);
	backdrop-filter: blur(40rpx);
	padding: 16rpx 16rpx 16rpx 40rpx;
	border-radius: 198rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	z-index: 100;
	border: 1px solid rgba(255, 255, 255, 0.1);
	animation: slideUp 0.6s 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	opacity: 0;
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

.dock-info {
	display: flex;
	flex-direction: column;
}

.dock-price {
	color: #CCFF00;
	font-weight: 800;
	font-size: 32rpx;
}

.dock-desc {
	color: #94a3b8;
	font-size: 20rpx;
}

.btn-main {
	background: #CCFF00;
	color: #050505;
	border: none;
	height: 88rpx;
	padding: 0 56rpx;
	border-radius: 198rpx;
	font-size: 28rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-right: 8rpx;
	transition: all 0.2s ease;
}

.btn-main:active {
	opacity: 0.8;
	transform: scale(0.96);
}

.btn-main::after {
	border: none;
}

.btn-arrow {
	font-size: 32rpx;
	font-weight: 900;
}
</style>
