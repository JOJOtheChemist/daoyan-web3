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
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.15) 0%, rgba(31, 17, 24, 0.6) 100%);
  border: 1px solid rgba(236, 72, 153, 0.3);
  border-radius: 40rpx;
  padding: 32rpx;
  position: relative;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.2);
  margin: 32rpx 40rpx;
  backdrop-filter: blur(10px);
}

/* 霓虹光效 */
.gift-invite-card::before {
  content: '';
  position: absolute;
  top: -20%;
  right: -20%;
  width: 300rpx;
  height: 300rpx;
  background: radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, transparent 70%);
  filter: blur(40px);
  pointer-events: none;
}

.gi-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24rpx;
  position: relative;
  z-index: 1;
}

.gi-text {
  flex: 1;
}

.gi-icon {
  font-size: 40rpx;
  background: rgba(255, 255, 255, 0.1);
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.gi-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #FBCFE8;
  margin-bottom: 12rpx;
  text-shadow: 0 0 10rpx rgba(236, 72, 153, 0.3);
}

.gi-sub {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
}

.gi-benefits {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  border: 1px solid rgba(255, 255, 255, 0.05);
  position: relative;
  z-index: 1;
}

.gb-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.gb-check {
  color: #EC4899;
  font-weight: 800;
  text-shadow: 0 0 10rpx rgba(236, 72, 153, 0.5);
}

.btn-gift-action {
  width: 100%;
  background: #EC4899;
  color: #fff;
  padding: 20rpx;
  border-radius: 24rpx;
  border: none;
  font-size: 26rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  box-shadow: 0 8rpx 30rpx rgba(236, 72, 153, 0.3);
  transition: all 0.2s;
  position: relative;
  z-index: 1;
}

.btn-gift-action::after {
  border: none;
}

.btn-gift-action[disabled] {
  opacity: 0.7;
  background: #9D174D;
}

.btn-gift-action text {
  color: #FDE047;
}
</style>
