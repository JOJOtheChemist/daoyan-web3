<template>
  <view class="loading-overlay" v-if="visible">
    <view class="loader"></view>
    <text class="loading-text">{{ text }}</text>
  </view>
</template>

<script>
export default {
  name: 'LoadingOverlay',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    text: {
      type: String,
      default: '加载中...'
    }
  }
}
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  background: #050505;
}

.loader {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid rgba(108, 93, 211, 0.1);
  border-top-color: #6C5DD3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 30rpx;
}

.loading-text {
  font-size: 26rpx;
  color: #6C5DD3;
  opacity: 0.8;
  letter-spacing: 2rpx;
  font-weight: 600;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
