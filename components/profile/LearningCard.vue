<template>
  <view class="learning-card" @click="handleClick">
    <view style="font-size: 48rpx;">{{ learning.icon }}</view>
    <view class="lc-info">
      <view class="lc-title">
        {{ learning.title }}
        <text class="lc-tag">{{ learning.level }}</text>
      </view>
      <view class="lc-bar-bg">
        <view class="lc-bar-fill" :style="{ width: learning.progress + '%' }"></view>
      </view>
    </view>
    <view class="lc-pct">{{ learning.progress }}%</view>
  </view>
</template>

<script>
export default {
  name: 'LearningCard',
  props: {
    learning: {
      type: Object,
      default: () => ({
        icon: '🎓',
        title: '未来品牌视觉实战课',
        level: '进阶',
        progress: 75
      })
    }
  },
  methods: {
    handleClick() {
      this.$emit('click')
    }
  }
}
</script>

<style scoped>
.learning-card {
  background: #fff;
  border-radius: 40rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  border-left: 8rpx solid #C4F82B;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.03);
}

.lc-info {
  flex: 1;
}

.lc-title {
  font-size: 26rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.lc-tag {
  font-size: 20rpx;
  background: #E0C3FC;
  color: #6C5DD3;
  padding: 2rpx 8rpx;
  border-radius: 6rpx;
}

.lc-bar-bg {
  height: 8rpx;
  background: #F3F4F6;
  border-radius: 4rpx;
  width: 100%;
}

.lc-bar-fill {
  height: 100%;
  background: #6C5DD3;
  border-radius: 4rpx;
  transition: width 0.3s;
}

.lc-pct {
  font-size: 28rpx;
  font-weight: 800;
  color: #6C5DD3;
}
</style>
