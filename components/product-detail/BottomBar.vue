<template>
  <view class="bottom-bar">
    <view class="action-icons">
      <view 
        :class="['icon-box', liked ? 'active' : '']" 
        @tap="handleLike"
      >
        <text>{{ liked ? '❤️' : '🤍' }}</text>
      </view>
      <view class="icon-box" @tap="handleShare">
        <text>🔗</text>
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
  data() {
    return {
      liked: false
    }
  },
  methods: {
    handleLike() {
      this.liked = !this.liked;
      this.$emit('like', this.liked);
      uni.showToast({ 
        title: this.liked ? '已收藏' : '已取消收藏', 
        icon: 'none',
        duration: 1000
      });
    },
    handleShare() {
      this.$emit('share');
      uni.showToast({ title: '分享功能开发中', icon: 'none' });
    },
    handleCTA() {
      this.$emit('cta-click');
      uni.showToast({ title: '跳转产品页面...', icon: 'none' });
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
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(12px);
  padding: 16rpx;
  border-radius: 99rpx;
  box-shadow: 0 20rpx 80rpx rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(255,255,255,0.8);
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
  background: #F3F4F6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  color: #4B5563;
  transition: all 0.2s;
}

.icon-box.active {
  background: #fee2e2;
}

.main-cta {
  background: #1F2937;
  color: #C4F82B;
  padding: 24rpx 48rpx;
  border-radius: 99rpx;
  font-weight: 700;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.arrow {
  font-size: 28rpx;
}
</style>
