<template>
  <view class="progress-card">
    <view class="pc-head">
      <text>{{ progress.label }}</text>
      <text class="pc-val">{{ progress.current }}/{{ progress.total }} pts</text>
    </view>
    <view class="progress-track">
      <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
    </view>
    
    <view class="invite-row">
      <view class="invite-text">
        再邀请 <text style="color: #C4F82B; font-weight: bold;">{{ progress.remaining }}</text> 位好友兑换周末通票
      </view>
      <view class="btn-copy" @click="handleCopyCode">CODE: {{ progress.code }}</view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ProgressCard',
  props: {
    progress: {
      type: Object,
      default: () => ({
        label: '下一张免票进度',
        current: 800,
        total: 1000,
        remaining: 1,
        code: '8X92K'
      })
    }
  },
  computed: {
    progressPercent() {
      return (this.progress.current / this.progress.total) * 100
    }
  },
  methods: {
    handleCopyCode() {
      uni.setClipboardData({
        data: this.progress.code,
        success: () => {
          uni.showToast({
            title: '邀请码已复制',
            icon: 'success'
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.progress-card {
  background: #121212;
  color: #fff;
  border-radius: 40rpx;
  padding: 32rpx 40rpx;
  margin-bottom: 48rpx;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.pc-head {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  margin-bottom: 16rpx;
  opacity: 0.9;
}

.pc-val {
  font-weight: 700;
  color: #C4F82B;
}

.progress-track {
  height: 12rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6rpx;
  margin-bottom: 24rpx;
}

.progress-fill {
  height: 100%;
  background: #C4F82B;
  border-radius: 6rpx;
  box-shadow: 0 0 20rpx rgba(196, 248, 43, 0.4);
  transition: width 0.3s;
}

.invite-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 22rpx;
}

.invite-text {
  opacity: 0.8;
}

.btn-copy {
  background: rgba(255, 255, 255, 0.15);
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  font-family: monospace;
  letter-spacing: 2rpx;
}
</style>
