<template>
	<view class="bottom-dock">
		<view class="service-row">
			<text class="srv-tag"><text class="srv-check">✓</text> 永久回放</text>
			<text class="srv-tag"><text class="srv-check">✓</text> 导师1v1答疑</text>
			<text class="srv-tag"><text class="srv-check">✓</text> 7天不满意退款</text>
			<text class="srv-tag"><text class="srv-check">✓</text> 积分抵扣</text>
		</view>
		<view class="buy-row">
			<view class="price-box">
				<view class="price-now"><text>￥</text>{{ price }}</view>
				<view class="price-old">￥{{ originalPrice }}</view>
			</view>
			<button class="btn-buy" @tap="$emit('buy')">
				立即报名
			</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'BottomDock',
	props: {
		price: { type: [String, Number], default: 399 },
		originalPrice: { type: [String, Number], default: 1299 }
	}
}
</script>

<style scoped>
.bottom-dock { 
	position: fixed; 
	bottom: 0; 
	left: 0; 
	right: 0; 
	background: rgba(18, 18, 18, 0.9); 
	backdrop-filter: blur(16px);
	border-top: 1px solid rgba(255, 255, 255, 0.1); 
	padding: 24rpx 40rpx 60rpx; 
	z-index: 100; 
	box-shadow: 0 -20rpx 60rpx rgba(0,0,0,0.4);
}

.service-row { 
	display: flex; 
	gap: 24rpx; 
	justify-content: center; 
	margin-bottom: 24rpx; 
	flex-wrap: wrap;
}

.srv-tag { font-size: 20rpx; color: rgba(241, 241, 241, 0.5); display: flex; align-items: center; gap: 12rpx; }
.srv-check { width: 32rpx; height: 32rpx; background: #CCFF00; color: #121212; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 22rpx; font-weight: 900; flex-shrink: 0; }

.buy-row { 
	display: flex; 
	align-items: center; 
	justify-content: space-between; 
	gap: 32rpx;
}

.price-box { 
	display: flex; 
	flex-direction: column; 
}

.price-now { 
	font-size: 48rpx; 
	font-weight: 800; 
	color: #FF2E93; 
	line-height: 1; 
}

.price-now text { 
	font-size: 28rpx; 
}

.price-old { 
	font-size: 22rpx; 
	text-decoration: line-through; 
	color: rgba(241, 241, 241, 0.4); 
	margin-top: 8rpx; 
}

.btn-buy { 
	flex: 1;
	background: #CCFF00; 
	color: #121212; 
	border: none; 
	padding: 14rpx 32rpx; 
	border-radius: 32rpx; 
	font-size: 32rpx; 
	font-weight: 700; 
	box-shadow: 0 8rpx 24rpx rgba(204, 255, 0, 0.2); 
	display: flex; 
	align-items: center; 
	justify-content: center; 
	gap: 16rpx;
}

.btn-buy::after { 
	border: none; 
}
</style>
