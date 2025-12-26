<template>
  <view class="gift-invite-card">
    <view class="gi-header">
      <view class="gi-text">
        <view class="gi-title">{{ title }}</view>
        <view class="gi-sub">{{ subtitle }}</view>
      </view>
      <view class="gi-icon">🎁</view>
    </view>

    <view class="gi-benefits">
      <view class="gb-item" v-for="(benefit, index) in benefits" :key="index">
        <text class="gb-check">✓</text> {{ benefit }}
      </view>
    </view>

    <button class="btn-gift-action" :disabled="loading" @click="handleGift">
      <text v-if="loading">⏳</text>
      <text v-else>⚡️</text>
      {{ loading ? '支付中...' : actionText }}
    </button>
  </view>
</template>

<script>
export default {
  name: 'GiftInviteCard',
  props: {
    title: {
      type: String,
      default: '邀请 Ta 一起线下同游'
    },
    subtitle: {
      type: String,
      default: '赠送会员权益,解锁同行名额'
    },
    benefits: {
      type: Array,
      default: () => [
        '赠送 3 张线下活动门票 (价值 ¥299)',
        '解锁「同行者」专属身份标识',
        '优先查看 Ta 的行程安排'
      ]
    },
    actionText: {
      type: String,
      default: '赠送 PRO 会员 (¥99/年)'
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleGift() {
      if (!this.loading) {
        this.$emit('gift-click')
      }
    }
  }
}
</script>

<style scoped>
.gift-invite-card {
  background: linear-gradient(135deg, #FFF0F5 0%, #F5F3FF 100%);
  border: 2rpx solid #FBCFE8;
  border-radius: 40rpx;
  padding: 24rpx;
  position: relative;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(236, 72, 153, 0.08);
  margin: 24rpx 40rpx;
}

.gi-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.gi-text {
  flex: 1;
}

.gi-icon {
  font-size: 40rpx;
  background: #fff;
  width: 68rpx;
  height: 68rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}

.gi-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #831843;
  margin-bottom: 8rpx;
}

.gi-sub {
  font-size: 24rpx;
  color: #BE185D;
  line-height: 1.4;
  opacity: 0.9;
}

.gi-benefits {
  background: rgba(255, 255, 255, 0.6);
  border-radius: 20rpx;
  padding: 16rpx;
  margin-bottom: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.gb-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 24rpx;
  color: #9D174D;
  font-weight: 600;
}

.gb-check {
  color: #EC4899;
  font-weight: 800;
}

.btn-gift-action {
  width: 100%;
  background: #1F2937;
  color: #fff;
  padding: 14rpx;
  border-radius: 20rpx;
  border: none;
  font-size: 24rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  box-shadow: 0 8rpx 30rpx rgba(31, 41, 55, 0.2);
  transition: all 0.2s;
}

.btn-gift-action::after {
  border: none;
}

.btn-gift-action[disabled] {
  opacity: 0.7;
}

.btn-gift-action text {
  color: #FCD34D;
}
</style>
