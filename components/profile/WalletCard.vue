<template>
  <view class="wallet-card">
    <!-- 会员卡片 (复用充值页样式) -->
    <view class="membership-banner" :class="{ 'is-vip': isMember }" @click="goMembership">
      <view class="banner-bg"></view>
      <view class="banner-content">
        <view class="vip-info">
          <view class="vip-details">
            <text class="vip-status">{{ isMember ? 'PRO 会员' : '加入会员 开启特权' }}</text>
            <text v-if="isMember" class="vip-date">有效期至 {{ vipInfo.expireDate }}</text>
            <text v-else class="vip-tip">尊享大咖链接、资源对接等六大权益</text>
          </view>
        </view>
        <view class="vip-action">
          <text class="action-text">{{ isMember ? '详情' : '立即开通' }}</text>
          <text class="action-arrow">→</text>
        </view>
      </view>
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
        <view class="asset-links">
          <text class="asset-link" @click="handleWithdraw">去提现 →</text>
          <text class="asset-link secondary" @click="handleQrManage">收款码</text>
        </view>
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
        points: 0,
        earnings: '0'
      })
    },
    isMember: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    goMembership() {
      uni.navigateTo({
        url: '/pages/profile/membership-pay'
      })
    },
    handleExchange() {
      this.$emit('exchange-click')
    },
    handleWithdraw() {
      this.$emit('withdraw-click')
    },
    handleQrManage() {
      this.$emit('qr-manage-click')
    }
  }
}
</script>

<style scoped>
.wallet-card {
  background: transparent;
  border-radius: 0 0 48rpx 48rpx;
  padding: 8rpx 40rpx 24rpx 40rpx;
  color: #fff;
  position: relative;
  overflow: hidden;
  margin-top: 0;
  z-index: 1;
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

.membership-banner {
  height: 120rpx;
  border-radius: 20rpx;
  position: relative;
  overflow: hidden;
  margin-bottom: 8rpx;
  background: linear-gradient(135deg, #1A1A1A 0%, #333333 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.membership-banner.is-vip {
  background: linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%);
  border-color: rgba(204, 255, 0, 0.3);
}

.banner-bg {
  position: absolute;
  top: -50%;
  right: -20%;
  width: 200rpx;
  height: 200rpx;
  background: radial-gradient(circle, rgba(204, 255, 0, 0.2) 0%, transparent 70%);
  filter: blur(30px);
}

.banner-content {
  position: relative;
  z-index: 1;
  padding: 0 30rpx;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.vip-info {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.vip-icon {
  font-size: 40rpx;
  filter: drop-shadow(0 0 10rpx rgba(204, 255, 0, 0.3));
}

.vip-details {
  display: flex;
  flex-direction: column;
}

.vip-status {
  font-size: 28rpx;
  font-weight: 800;
  color: #CCFF00;
}

.vip-date, .vip-tip {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.5);
}

.vip-action {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(204, 255, 0, 0.1);
  padding: 8rpx 20rpx;
  border-radius: 30rpx;
}

.action-text {
  font-size: 20rpx;
  font-weight: 700;
  color: #CCFF00;
}

.action-arrow {
  font-size: 20rpx;
  color: #CCFF00;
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

.asset-links {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.asset-link {
  font-size: 22rpx;
  color: #C4F82B;
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.asset-link.secondary {
  color: rgba(255, 255, 255, 0.4);
  font-size: 20rpx;
  background: rgba(255, 255, 255, 0.05);
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}
</style>
