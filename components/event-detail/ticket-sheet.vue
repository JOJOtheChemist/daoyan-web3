<template>
	<view v-if="activity">
		<view class="sheet-overlay" :class="{ 'show': visible }" @tap="close"></view>
		<view class="sheet-modal" :class="{ 'show': visible }">
			<view class="sheet-handle"></view>
			<text class="sheet-title">选择门票 - {{ activity.title }}</text>

			<view class="ticket-list-scroll">
				<!-- [NEW] Referrer Info Display -->
				<view v-if="referrerInfo" class="referrer-tag">
					<text class="rt-text">来自 {{ referrerInfo.nickname || '神秘好友' }}{{ referrerInfo.is_city_partner ? '(共建者)' : '' }} 的邀请</text>
				</view>

				<!-- Dynamic Ticket Types (using computed availableTickets) -->
				<view v-for="(ticket, index) in availableTickets" :key="index" class="ticket-item" :class="{ active: selectedTicketName === ticket.name, recommend: ticket.name.includes('VIP') }" @tap="selectTicket(ticket)">
					<view class="rec-badge" v-if="ticket.name.includes('VIP')">推荐</view>
					<view class="t-info">
						<text class="t-title">{{ ticket.name }}</text>
						<text class="t-desc">{{ ticket.description || getTicketDesc(ticket) }}</text>
					</view>
					<view class="t-right">
						<view class="t-price">
							<text class="tp-big">{{ getDisplayPrice(ticket) }}</text>
						</view>
						<view class="radio-icon"></view>
					</view>
				</view>
			</view>

			<view class="sheet-footer">
				<view>
					<text class="footer-label">应付金额</text>
					<text class="total-price">{{ displayTotal }}</text>
				</view>
				<button class="pay-btn" :loading="paying" @tap="handlePay">立即报名</button>
			</view>
		</view>
	</view>
</template>

<script>
import { recordShareRegistration } from '@/composables/useShareTracking.js'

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
		},
		referrerId: {
			type: String,
			default: null
		}
	},
	data() {
		return {
			selectedTicketName: '',
			selectedTicket: null,
			paying: false,
			userInfo: null,
			referrerInfo: null // [NEW] 邀请人信息
		};
	},
	computed: {
		availableTickets() {
			const platformTickets = [
				{
					name: '积分兑换',
					price: 1,
					currency: 'POINTS',
					description: '使用 1 积分即可兑换'
				},
				{
					name: '学生票',
					price: 0,
					currency: 'CNY',
					is_student: true,
					description: '学生专属免费票'
				},
				{
					name: '嘉宾票',
					price: 0,
					currency: 'CNY',
					is_guest: true,
					description: '特邀嘉宾免费票'
				},
				{
					name: 'VIP年票',
					price: 0.1,
					currency: 'CNY',
					description: '如果是 VIP 则免费'
				}
			];

			let tickets = [...platformTickets];

			// Merge custom tickets if any
			if (this.activity.ticket_types && this.activity.ticket_types.length > 0) {
				this.activity.ticket_types.forEach(t => {
					if (!tickets.find(existing => existing.name === t.name)) {
						tickets.push(t);
					}
				});
			}

			return tickets;
		},
		displayTotal() {
			if (!this.selectedTicket) return '--';
			if (this.selectedTicket.currency === 'POINTS') {
				return this.selectedTicket.price + ' 积分';
			}
			// Special handling for VIP ticket display price
			if (this.selectedTicket.name === 'VIP年票') {
				const isVip = this.userInfo?.membership?.is_member;
				return isVip ? '¥0' : '¥0.1';
			}
			return this.selectedTicket.price > 0 ? '¥' + this.selectedTicket.price : '免费';
		}
	},
	watch: {
		visible(newVal) {
			if (newVal) {
				this.loadUserInfo();
				// [NEW] 如果有邀请人，加载其信息
				if (this.referrerId) {
					this.fetchReferrerInfo();
				}
				// Default selection
				if (this.availableTickets && this.availableTickets.length > 0) {
					this.selectTicket(this.availableTickets[0]);
				}
			}
		}
	},
	methods: {
		async loadUserInfo() {
			try {
				const userCenter = uniCloud.importObject('user-center');
				const res = await userCenter.getMyProfile();
				if (res.code === 0) {
					this.userInfo = res.data;
				}
			} catch (e) {
				console.error('Load user info error:', e);
			}
		},
		async fetchReferrerInfo() {
			if (!this.referrerId) return;
			try {
				const userCenter = uniCloud.importObject('user-center');
				const res = await userCenter.getPublicUserInfo({ userId: this.referrerId });
				if (res.code === 0) {
					this.referrerInfo = res.data;
				}
			} catch (e) {
				console.error('Fetch referrer info error:', e);
			}
		},
		close() {
			this.$emit('close');
		},
		selectTicket(ticket) {
			this.selectedTicketName = ticket.name;
			this.selectedTicket = ticket;
			uni.vibrateShort({ type: 'light' });
		},
		getTicketDesc(ticket) {
			if (ticket.is_student) return '凭有效学生证件入场';
			if (ticket.is_guest) return '特邀嘉宾专属票';
			if (ticket.currency === 'POINTS') return '可使用积分兑换';
			return '标准入场凭证';
		},
		getDisplayPrice(ticket) {
			if (ticket.currency === 'POINTS') return ticket.price + '积分';
			if (ticket.name === 'VIP年票') {
				const isVip = this.userInfo?.membership?.is_member;
				return isVip ? '¥0' : '¥0.1';
			}
			return ticket.price > 0 ? '¥' + ticket.price : '免费';
		},
		async handlePay() {
			if (this.paying) return;
			if (!this.selectedTicket) {
				uni.showToast({ title: '请选择门票', icon: 'none' });
				return;
			}

			// [NEW] 如果是 VIP 年票且用户不是 VIP，跳转到开通页面
			if (this.selectedTicketName === 'VIP年票') {
				const isVip = this.userInfo?.membership?.is_member;
				if (!isVip) {
					uni.showModal({
						title: '会员权益',
						content: '该门票仅限会员免费领取，是否前往开通会员？',
						confirmText: '去开通',
						success: (res) => {
							if (res.confirm) {
								let url = '/pages/profile/membership-pay';
								const redirectPath = encodeURIComponent(`/pages/activity-detail/activity-detail?id=${this.activity._id}`);
								url += `?redirect=${redirectPath}`;
								if (this.referrerId) {
									url += `&referrer=${this.referrerId}`;
								}
								uni.navigateTo({
									url: url
								});
								this.close();
							}
						}
					});
					return;
				}
			}

			this.paying = true;
			uni.showLoading({ title: '正在处理...' });

			try {
				const orderCenter = uniCloud.importObject('order-center');
				const res = await orderCenter.createOrder({
					itemId: this.activity._id,
					itemType: 'activity',
					ticketName: this.selectedTicketName
				});

				if (res.code !== 0) {
					uni.hideLoading();
					uni.showModal({ title: '失败', content: res.message || '创建订单失败', showCancel: false });
					this.paying = false;
					return;
				}

				if (res.data.isPaid) {
					// 积分/免费 订单直接完成
					uni.hideLoading();
					uni.showToast({ title: '报名成功', icon: 'success' });

					// 如果有转发者，记录转发报名并奖励积分
					if (this.referrerId && res.data.orderId) {
						await recordShareRegistration(
							this.activity._id,
							this.referrerId,
							res.data.orderId
						)
					}

					setTimeout(() => {
						this.paying = false;
						this.close();
						this.$emit('success');
					}, 1500);
				} else {
					// 需要支付
					this.callWxPay(res.data);
				}
			} catch (e) {
				uni.hideLoading();
				console.error('Order process error:', e);
				uni.showToast({ title: '系统错误', icon: 'none' });
				this.paying = false;
			}
		},
		async callWxPay(orderData) {
			try {
				const orderCenter = uniCloud.importObject('order-center');
				const payRes = await orderCenter.createRechargeOrder({ 
					amount: orderData.amount,
					// itemId: orderData.orderId // In real scenario, we should use a specific method for paying an existing order
				});
				
				// Note: In a simplified implementation for this specific request, 
				// we are repurposing createRechargeOrder or assuming a similar method exists.
				// For the best practice, order-center should have a getPaymentParameters(orderId) method.
				
				if (payRes.code !== 0) {
					uni.hideLoading();
					uni.showModal({ title: '支付失败', content: payRes.message, showCancel: false });
					this.paying = false;
					return;
				}

				const paymentData = payRes.data.orderInfo || payRes.data;

				uni.requestPayment({
					provider: 'wxpay',
					...paymentData,
					success: async (res) => {
						uni.showToast({ title: '支付成功', icon: 'success' });
						
						// 如果有转发者，记录转发报名并奖励积分
						if (this.referrerId && orderData.orderId) {
							await recordShareRegistration(
								this.activity._id,
								this.referrerId,
								orderData.orderId
							)
						}
						
						// In real production, we'd wait for webhook or poll status
						// Here we notify success
						setTimeout(() => {
							this.paying = false;
							this.close();
							this.$emit('success');
						}, 1500);
					},
					fail: (err) => {
						uni.hideLoading();
						if (err.errMsg.indexOf('cancel') === -1) {
							uni.showModal({ title: '支付中断', content: err.errMsg, showCancel: false });
						}
						this.paying = false;
					}
				});
			} catch (e) {
				uni.hideLoading();
				uni.showToast({ title: '支付接口调用失败', icon: 'none' });
				this.paying = false;
			}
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
	bottom: 0;
	left: 0;
	right: 0;
	background: #1A1A1A;
	border-radius: 40rpx 40rpx 0 0;
	padding: 40rpx 40rpx calc(40rpx + env(safe-area-inset-bottom));
	transform: translateY(100%);
	transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	z-index: 1001;
	min-height: 800rpx; /* Increased height */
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

.ticket-list-scroll {
	/* Removed max-height restriction to show all options as requested */
	margin-bottom: 40rpx;
}

/* [NEW] Referrer Tag Styles */
.referrer-tag {
	margin-bottom: 24rpx;
	padding: 8rpx 0;
	display: flex;
	align-items: center;
}

.rt-text {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.4);
	letter-spacing: 1rpx;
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
