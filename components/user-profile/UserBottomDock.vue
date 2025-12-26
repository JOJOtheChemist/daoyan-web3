<template>
  <view class="user-dock">
    <view class="dock-message">{{ message }}</view>
    <button class="dock-btn" @click="handleExchange">{{ buttonText }}</button>
  </view>
</template>

<script>
export default {
  name: 'UserBottomDock',
  props: {
    message: {
      type: String,
      default: '留言：希望能聊聊合作...'
    },
    buttonText: {
      type: String,
      default: '交换名片'
    }
  },
  methods: {
    handleExchange() {
      this.$emit('exchange-click')
    }
  }
}
</script>

<style scoped>
.user-dock {
  position: fixed;
  bottom: 40rpx;
  left: 40rpx;
  right: 40rpx;
  max-width: 880rpx;
  margin: 0 auto;
  background: rgba(31, 41, 55, 0.95);
  backdrop-filter: blur(24rpx);
  padding: 16rpx 16rpx 16rpx 40rpx;
  border-radius: 198rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 20rpx 80rpx rgba(0, 0, 0, 0.2);
  z-index: 100;
}

.dock-message {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dock-btn {
  background: #C4F82B;
  color: #1F2937;
  border: none;
  padding: 14rpx 32rpx;
  border-radius: 198rpx;
  font-size: 24rpx;
  font-weight: 700;
  flex-shrink: 0;
}

.dock-btn::after {
  border: none;
}
</style>
