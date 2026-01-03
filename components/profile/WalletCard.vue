<template>
  <view class="wallet-card">
    <!-- 会员行 -->
    <view class="wallet-header">
      <view class="vip-info">
        <text class="vip-icon">👑</text>
        <text class="vip-text">{{ vipInfo.type }}</text>
        <text class="vip-date">有效期至 {{ vipInfo.expireDate }}</text>
      </view>
      <view class="renew-tag">{{ vipInfo.renewTag }}</view>
      <view class="test-pay-btn" @click.stop="handleTestPay" style="margin-left: 20rpx; background: #FF2E93; font-size: 20rpx; padding: 4rpx 16rpx; border-radius: 8rpx;">测试充值0.1元</view>
    </view>

    <!-- 资产网格 -->
    <view class="assets-grid">
      <view class="asset-item">
        <text class="asset-lbl">MY POINTS</text>
        <text class="asset-val">{{ wallet.points }}</text>
        <text class="asset-link" @click="handleExchange">兑换商城 →</text>
      </view>
      <view class="asset-item" style="padding-left: 40rpx;">
        <text class="asset-lbl">EARNINGS</text>
        <text class="asset-val"><text style="font-size: 28rpx;">￥</text>{{ wallet.earnings }}</text>
        <text class="asset-link" @click="handleWithdraw">去提现 →</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'WalletCard',
  props: {
    vipInfo: {
      type: Object,
      default: () => ({
        type: 'PRO 会员',
        expireDate: '2024.12.31',
        renewTag: '早鸟 8 折'
      })
    },
    wallet: {
      type: Object,
      default: () => ({
        points: '3,420',
        earnings: '840'
      })
    }
  },
  methods: {
    handleExchange() {
      this.$emit('exchange-click')
    },
    handleWithdraw() {
      this.$emit('withdraw-click')
    },
    handleTestPay() {
      console.log('WalletCard: Test Pay Clicked')
      this.$emit('test-pay')
    }
  }
}
</script>

<style scoped>
.wallet-card {
  background: #121212;
  border-radius: 0 0 48rpx 48rpx;
  padding: 32rpx 40rpx;
  color: #fff;
  position: relative;
  overflow: hidden;
  margin-top: 0;
}

.wallet-card::after {
  content: '';
  position: absolute;
  top: -60rpx;
  right: -40rpx;
  width: 200rpx;
  height: 200rpx;
  background: #C4F82B;
  opacity: 0.15;
  filter: blur(80rpx);
  border-radius: 50%;
  pointer-events: none;
}

.wallet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
  padding-bottom: 24rpx;
  border-bottom: 2rpx solid rgba(255, 255, 255, 0.1);
}

.vip-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.vip-icon {
  font-size: 32rpx;
}

.vip-text {
  font-size: 24rpx;
  font-weight: 600;
}

.vip-date {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 8rpx;
}

.renew-tag {
  background: #C4F82B;
  color: #1F2937;
  font-size: 20rpx;
  font-weight: 700;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
}

.assets-grid {
  display: flex;
  position: relative;
}

.assets-grid::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 10%;
  bottom: 10%;
  width: 2rpx;
  background: rgba(255, 255, 255, 0.1);
}

.asset-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-right: 20rpx;
}

.asset-lbl {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 8rpx;
  letter-spacing: 1rpx;
}

.asset-val {
  font-size: 40rpx;
  font-weight: 800;
  margin-bottom: 8rpx;
}

.asset-link {
  font-size: 22rpx;
  color: #C4F82B;
  display: flex;
  align-items: center;
  gap: 4rpx;
}
</style>
