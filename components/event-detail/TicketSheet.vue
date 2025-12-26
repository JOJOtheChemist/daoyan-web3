<template>
	<view>
		<view class="sheet-overlay" :class="{ 'show': visible }" @tap="close"></view>
		<view class="sheet-modal" :class="{ 'show': visible }">
			<view class="sheet-handle"></view>
			<text class="sheet-title">选择门票</text>

			<view class="ticket-item" :class="{ active: selectedPrice === 0 }" @tap="selectTicket(0)">
				<view class="t-info">
					<text class="t-title">围观票 (Free)</text>
					<text class="t-desc">仅限线上直播观看，无回放</text>
				</view>
				<view class="t-right">
					<view class="t-price">
						<text class="tp-big">¥0</text>
					</view>
					<view class="radio-icon"></view>
				</view>
			</view>

			<view class="ticket-item" :class="{ active: selectedPrice === 199 }" @tap="selectTicket(199)">
				<view class="t-info">
					<text class="t-title">单场派对票</text>
					<text class="t-desc">含伴手礼、下午茶及所有资料</text>
				</view>
				<view class="t-right">
					<view class="t-price">
						<text class="tp-big">¥199</text>
						<text class="tp-del">¥299</text>
					</view>
					<view class="radio-icon"></view>
				</view>
			</view>

			<view class="ticket-item recommend" :class="{ active: selectedPrice === 399 }" @tap="selectTicket(399)">
				<view class="rec-badge">推荐</view>
				<view class="t-info">
					<text class="t-title">全国年会员通票</text>
					<text class="t-desc">全年免费参加 + 导师1v1</text>
				</view>
				<view class="t-right">
					<view class="t-price">
						<text class="tp-big">¥399</text>
						<text class="tp-del">¥1299</text>
					</view>
					<view class="radio-icon"></view>
				</view>
			</view>

			<view class="sheet-footer">
				<view>
					<text class="footer-label">总计金额</text>
					<text class="total-price">¥{{ selectedPrice }}</text>
				</view>
				<button class="pay-btn" @tap="pay">立即支付</button>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'TicketSheet',
	props: {
		visible: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			selectedPrice: 399
		};
	},
	methods: {
		close() {
			this.$emit('close');
		},
		selectTicket(price) {
			this.selectedPrice = price;
			// 震动反馈
			uni.vibrateShort({
				type: 'light'
			});
		},
		pay() {
			uni.showToast({
				title: '调起支付接口...',
				icon: 'none'
			});
		}
	}
}
</script>

<style scoped>
.sheet-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	backdrop-filter: blur(8rpx);
	z-index: 998;
	opacity: 0;
	pointer-events: none;
	transition: opacity 0.3s;
}

.sheet-overlay.show {
	opacity: 1;
	pointer-events: auto;
}

.sheet-modal {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	background: #FFFFFF;
	border-radius: 64rpx 64rpx 0 0;
	padding: 48rpx 40rpx 60rpx;
	z-index: 999;
	transform: translateY(110%);
	transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.sheet-modal.show {
	transform: translateY(0);
}

.sheet-handle {
	width: 80rpx;
	height: 10rpx;
	background: #E5E7EB;
	border-radius: 20rpx;
	margin: 0 auto 48rpx;
}

.sheet-title {
	font-size: 36rpx;
	font-weight: 800;
	margin-bottom: 40rpx;
	display: block;
}

.ticket-item {
	border: 2px solid #F3F4F6;
	border-radius: 40rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	position: relative;
	overflow: hidden;
	transition: all 0.2s;
}

.ticket-item.active {
	border-color: #6C5DD3;
	background: #F5F3FF;
}

.ticket-item.recommend {
	border: 2px solid transparent;
	background: linear-gradient(#fff, #fff) padding-box,
		linear-gradient(45deg, #C4F82B, #6C5DD3) border-box;
}

.ticket-item.recommend.active {
	background: linear-gradient(#F5F3FF, #F5F3FF) padding-box,
		linear-gradient(45deg, #C4F82B, #6C5DD3) border-box;
}

.rec-badge {
	position: absolute;
	top: 0;
	left: 0;
	background: linear-gradient(90deg, #C4F82B, #6C5DD3);
	color: #1F2937;
	font-size: 20rpx;
	font-weight: 700;
	padding: 4rpx 16rpx;
	border-radius: 0 0 16rpx 0;
}

.t-info {
	flex: 1;
}

.t-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #1F2937;
	margin-bottom: 8rpx;
	display: block;
}

.t-desc {
	font-size: 22rpx;
	color: #6B7280;
	display: block;
}

.t-right {
	display: flex;
	align-items: center;
	gap: 24rpx;
}

.t-price {
	text-align: right;
}

.tp-big {
	font-size: 40rpx;
	font-weight: 800;
	color: #6C5DD3;
	display: block;
}

.tp-del {
	font-size: 22rpx;
	color: #9CA3AF;
	text-decoration: line-through;
}

.radio-icon {
	width: 44rpx;
	height: 44rpx;
	border-radius: 50%;
	border: 2px solid #D1D5DB;
	flex-shrink: 0;
	position: relative;
}

.ticket-item.active .radio-icon {
	border-color: #6C5DD3;
	background: #6C5DD3;
}

.ticket-item.active .radio-icon::after {
	content: '';
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 16rpx;
	height: 16rpx;
	background: #fff;
	border-radius: 50%;
}

.sheet-footer {
	margin-top: 48rpx;
	padding-top: 32rpx;
	border-top: 1px solid #F3F4F6;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.footer-label {
	font-size: 24rpx;
	color: #6B7280;
	display: block;
	margin-bottom: 8rpx;
}

.total-price {
	font-size: 48rpx;
	font-weight: 800;
	color: #1F2937;
}

.pay-btn {
	background: #6C5DD3;
	color: #fff;
	border: none;
	padding: 24rpx 72rpx;
	border-radius: 198rpx;
	font-size: 32rpx;
	font-weight: 600;
	box-shadow: 0 8rpx 30rpx rgba(108, 93, 211, 0.4);
}

.pay-btn::after {
	border: none;
}
</style>
