<template>
	<view v-if="activity">
		<view class="sheet-overlay" :class="{ 'show': visible }" @tap="close"></view>
		<view class="sheet-modal" :class="{ 'show': visible }">
			<view class="sheet-handle"></view>
			<text class="sheet-title">选择门票 - {{ activity.title }}</text>

			<!-- Free Ticket always shown as an option or only if activity is free -->
			<view class="ticket-item" :class="{ active: selectedPrice === 0 }" @tap="selectTicket(0)" v-if="activity.price === 0">
				<view class="t-info">
					<text class="t-title">基础报名 (Free)</text>
					<text class="t-desc">活动入场凭证，含茶歇</text>
				</view>
				<view class="t-right">
					<view class="t-price">
						<text class="tp-big">¥0</text>
					</view>
					<view class="radio-icon"></view>
				</view>
			</view>

			<!-- Paid Ticket -->
			<view class="ticket-item" :class="{ active: selectedPrice === activity.price }" @tap="selectTicket(activity.price)" v-if="activity.price > 0">
				<view class="t-info">
					<text class="t-title">入场门票</text>
					<text class="t-desc">含伴手礼、下午茶及所有资料</text>
				</view>
				<view class="t-right">
					<view class="t-price">
						<text class="tp-big">¥{{ activity.price }}</text>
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
		},
		activity: {
			type: Object,
			default: () => null
		}
	},
	data() {
		return {
			selectedPrice: 0
		};
	},
	watch: {
		activity: {
			immediate: true,
			handler(newVal) {
				if (newVal) {
					this.selectedPrice = newVal.price || 0;
				}
			}
		}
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
	background: rgba(0, 0, 0, 0.7);
	backdrop-filter: blur(12rpx);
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
	background: #121212;
	border-radius: 64rpx 64rpx 0 0;
	padding: 48rpx 40rpx calc(60rpx + env(safe-area-inset-bottom));
	z-index: 999;
	transform: translateY(110%);
	transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
	border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.sheet-modal.show {
	transform: translateY(0);
}

.sheet-handle {
	width: 80rpx;
	height: 8rpx;
	background: rgba(255, 255, 255, 0.1);
	border-radius: 20rpx;
	margin: 0 auto 48rpx;
}

.sheet-title {
	font-size: 36rpx;
	font-weight: 800;
	color: #F1F1F1;
	margin-bottom: 40rpx;
	display: block;
}

.ticket-item {
	border: 2px solid rgba(255, 255, 255, 0.05);
	background: rgba(255, 255, 255, 0.02);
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
	border-color: #CCFF00;
	background: rgba(204, 255, 0, 0.05);
}

.ticket-item.recommend {
	border: 2px solid transparent;
	background: linear-gradient(#1a1a1a, #1a1a1a) padding-box,
		linear-gradient(45deg, #CCFF00, #3B82F6) border-box;
}

.ticket-item.recommend.active {
	background: linear-gradient(rgba(204, 255, 0, 0.08), rgba(204, 255, 0, 0.08)) padding-box,
		linear-gradient(45deg, #CCFF00, #3B82F6) border-box;
}

.rec-badge {
	position: absolute;
	top: 0;
	left: 0;
	background: #CCFF00;
	color: #050505;
	font-size: 20rpx;
	font-weight: 800;
	padding: 4rpx 20rpx;
	border-radius: 0 0 16rpx 0;
}

.t-info {
	flex: 1;
}

.t-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #F1F1F1;
	margin-bottom: 8rpx;
	display: block;
}

.t-desc {
	font-size: 22rpx;
	color: #94a3b8;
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
	color: #CCFF00;
	display: block;
}

.tp-del {
	font-size: 22rpx;
	color: #4b5563;
	text-decoration: line-through;
}

.radio-icon {
	width: 44rpx;
	height: 44rpx;
	border-radius: 50%;
	border: 2px solid #333;
	flex-shrink: 0;
	position: relative;
}

.ticket-item.active .radio-icon {
	border-color: #CCFF00;
	background: #CCFF00;
}

.ticket-item.active .radio-icon::after {
	content: '';
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 16rpx;
	height: 16rpx;
	background: #050505;
	border-radius: 50%;
}

.sheet-footer {
	margin-top: 48rpx;
	padding-top: 32rpx;
	border-top: 1px solid rgba(255, 255, 255, 0.05);
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.footer-label {
	font-size: 24rpx;
	color: #64748b;
	display: block;
	margin-bottom: 8rpx;
}

.total-price {
	font-size: 48rpx;
	font-weight: 800;
	color: #CCFF00;
}

.pay-btn {
	background: #CCFF00;
	color: #050505;
	border: none;
	padding: 24rpx 72rpx;
	border-radius: 198rpx;
	font-size: 32rpx;
	font-weight: 800;
	box-shadow: 0 10rpx 40rpx rgba(204, 255, 0, 0.2);
	transition: all 0.2s ease;
}

.pay-btn:active {
	opacity: 0.8;
	transform: scale(0.96);
}

.pay-btn::after {
	border: none;
}
</style>
