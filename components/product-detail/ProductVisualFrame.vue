<template>
  <view class="visual-frame">
    <!-- Custom Page Background (Product Cover) -->
    <view class="page-backdrop" v-if="coverImage">
      <image :src="coverImage" mode="aspectFill" class="backdrop-image" />
      <view class="backdrop-overlay"></view>
    </view>

    <!-- Background Accents -->
    <view class="bg-accents" :style="{ opacity: coverImage ? 0.6 : 1 }">
      <view class="accent-dot dot-0"></view>
      <view class="accent-dot dot-1"></view>
      <view class="accent-dot dot-2"></view>
      <view class="accent-dot dot-3"></view>
    </view>

    <!-- Custom Header with Back Button -->
    <view class="custom-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-inner">
        <view class="back-btn-pill" @click="$emit('back')">
          <view class="back-arrow"></view>
        </view>
      </view>
    </view>

    <!-- Loading Overlay -->
    <view class="loading-overlay" v-if="loading">
      <view class="loader"></view>
      <text class="loading-text">{{ loadingText }}</text>
    </view>
    
    <slot v-else></slot>
  </view>
</template>

<script>
export default {
  name: 'ProductVisualFrame',
  props: {
    coverImage: String,
    loading: Boolean,
    loadingText: {
      type: String,
      default: '探索装备详情...'
    }
  },
  data() {
    return {
      statusBarHeight: uni.getSystemInfoSync().statusBarHeight
    };
  }
}
</script>

<style scoped>
.visual-frame {
  min-height: 100vh;
  background: #050505;
  position: relative;
  overflow: hidden;
}

.bg-accents {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.accent-dot {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}

.dot-0 {
  width: 600rpx; height: 600rpx;
  background: #6C5DD3; top: -100rpx; left: -200rpx;
  opacity: 0.25;
}

.dot-1 {
  width: 500rpx; height: 500rpx;
  background: #F9C830; top: -50rpx; right: -100rpx;
  opacity: 0.2;
}

.dot-2 {
  width: 600rpx; height: 600rpx;
  background: #FF2E93; top: 35%; left: -250rpx;
  opacity: 0.25;
}

.dot-3 {
  width: 450rpx; height: 450rpx;
  background: #00F0FF; bottom: 5%; right: -100rpx;
  opacity: 0.2;
}

.page-backdrop {
  position: fixed;
  top: 0; left: 0; width: 100%; height: 100%;
  z-index: -1;
}

.backdrop-image {
  width: 100%; height: 100%;
  opacity: 0.6;
}

.backdrop-overlay {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: linear-gradient(180deg, rgba(5,5,5,0.2) 0%, rgba(5,5,5,0.8) 50%, #050505 100%);
}

.custom-header {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 1000;
  background: transparent;
}

.header-inner {
  height: 44px;
  display: flex;
  align-items: center;
  padding: 0 40rpx;
}

.back-btn-pill {
  width: 80rpx; height: 80rpx;
  display: flex; align-items: center; justify-content: center;
  margin-left: -20rpx;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.2s ease;
}

.back-btn-pill:active {
  background: rgba(204, 255, 0, 0.2);
  transform: scale(0.9);
}

.back-arrow {
  width: 20rpx; height: 20rpx;
  border-top: 5rpx solid #F9C830;
  border-left: 5rpx solid #F9C830;
  transform: rotate(-45deg);
}

.loading-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  z-index: 10;
}

.loader {
  width: 60rpx; height: 60rpx;
  border: 4rpx solid rgba(204, 255, 0, 0.1);
  border-top-color: #F9C830;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 30rpx;
}

.loading-text {
  font-size: 26rpx;
  color: #F9C830;
  opacity: 0.8;
  letter-spacing: 2rpx;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
