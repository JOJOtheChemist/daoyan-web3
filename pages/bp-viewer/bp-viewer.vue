<template>
  <view class="bp-viewer-page">
    <!-- Header -->
    <view class="bp-header">
      <view class="header-left" @click="handleBack">
        <text class="back-icon">←</text>
        <text class="back-text">返回</text>
      </view>
      <view class="header-title">{{ bpName }}</view>
      <view class="header-right"></view>
    </view>

    <!-- Loading -->
    <view v-if="loading" class="loading-container">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- BP Content -->
    <web-view v-else :src="bpUrl" @message="handleMessage" @error="handleError"></web-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      bpUrl: '',
      bpName: 'BP文档',
      loading: true
    }
  },
  onLoad(options) {
    if (options.url) {
      this.bpUrl = decodeURIComponent(options.url)
    }
    if (options.name) {
      this.bpName = decodeURIComponent(options.name)
    }

    if (!this.bpUrl) {
      uni.showToast({ title: 'BP文件地址无效', icon: 'none' })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      // Simulate loading complete after a short delay
      setTimeout(() => {
        this.loading = false
      }, 800)
    }
  },
  methods: {
    handleBack() {
      uni.navigateBack()
    },
    handleMessage(event) {
      console.log('[bp-viewer] Message from web-view:', event.detail.data)
    },
    handleError(event) {
      console.error('[bp-viewer] Web-view error:', event)
      uni.showToast({ title: 'BP加载失败', icon: 'none' })
      this.loading = false
    }
  }
}
</script>

<style scoped>
page {
  background: #000;
}

.bp-viewer-page {
  width: 100%;
  height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
}

.bp-header {
  height: 88rpx;
  background: rgba(18, 18, 18, 0.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 12rpx 24rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s;
}

.header-left:active {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(0.95);
}

.back-icon {
  font-size: 32rpx;
  color: #F9C830;
}

.back-text {
  font-size: 26rpx;
  color: #F1F1F1;
  font-weight: 600;
}

.header-title {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  font-weight: 700;
  color: #F1F1F1;
  padding: 0 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-right {
  width: 120rpx;
}

.loading-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32rpx;
  margin-top: 88rpx;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid rgba(204, 255, 0, 0.2);
  border-top-color: #F9C830;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
}

web-view {
  flex: 1;
  margin-top: 88rpx;
}
</style>
