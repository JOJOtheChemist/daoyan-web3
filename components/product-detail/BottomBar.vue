<template>
  <view class="bottom-bar">
    <view class="action-icons">
      <view 
        :class="['icon-box', liked ? 'active' : '']" 
        @tap="handleLike"
      >
        <uni-icons :type="liked ? 'heart-filled' : 'heart'" size="24" :color="liked ? '#ef4444' : '#F1F1F1'"></uni-icons>
      </view>
      <view class="icon-box share-box" @tap="handleShare">
        <text class="share-text">转发</text>
      </view>
      <view v-if="bpFileUrl" class="icon-box bp-btn" @tap="handleViewBP">
        <text>BP</text>
      </view>
    </view>
    <view class="main-cta" @tap="handleCTA">
      <text>立即体验产品</text>
      <text class="arrow">→</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'bottom-bar',
  props: {
    liked: {
      type: Boolean,
      default: false
    },
    bpFileUrl: {
      type: String,
      default: ''
    }
  },
  methods: {
    handleLike() {
      this.$emit('like', !this.liked);
    },
    handleShare() {
      this.$emit('share');
    },
    handleCTA() {
      this.$emit('cta-click');
      uni.showToast({ title: '跳转产品页面...', icon: 'none' });
    },
    handleViewBP() {
      this.$emit('view-bp');
    }
  }
}
</script>

<style scoped>
.bottom-bar {
  position: fixed;
  bottom: 40rpx;
  left: 40rpx;
  right: 40rpx;
  max-width: 880rpx;
  margin: 0 auto;
  background: rgba(18, 18, 18, 0.8);
  backdrop-filter: blur(12px);
  padding: 16rpx;
  border-radius: 99rpx;
  box-shadow: 0 20rpx 80rpx rgba(0,0,0,0.5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(255,255,255,0.1);
  z-index: 100;
}

.action-icons {
  display: flex;
  gap: 16rpx;
  padding-left: 16rpx;
}

.icon-box {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  color: #F1F1F1;
  transition: all 0.2s;
}

.icon-box.active {
  background: rgba(239, 68, 68, 0.2);
}

.icon-box.share-box {
  width: auto;
  padding: 0 24rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 40rpx;
}

.share-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #F1F1F1;
}

.icon-box.bp-btn {
  background: rgba(204, 255, 0, 0.2);
  color: #CCFF00;
  font-size: 20rpx;
  font-weight: 800;
  border: 1px solid rgba(204, 255, 0, 0.3);
}

.main-cta {
  background: #CCFF00;
  color: #121212;
  padding: 24rpx 48rpx;
  border-radius: 99rpx;
  font-weight: 700;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  box-shadow: 0 8rpx 20rpx rgba(204, 255, 0, 0.2);
}

.arrow {
  font-size: 28rpx;
}
</style>
