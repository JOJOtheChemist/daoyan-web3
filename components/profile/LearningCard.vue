<template>
  <view class="learning-card" @click="handleClick">
    <view v-if="learning.icon && learning.icon.length <= 2" style="font-size: 48rpx;">{{ learning.icon }}</view>
    <view v-else class="lc-icon-placeholder"></view>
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
        icon: '',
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
  background: #121212;
  border-radius: 40rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  border-left: 8rpx solid #CCFF00;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-left: 8rpx solid #CCFF00;
}

.lc-icon-placeholder {
  width: 48rpx;
  height: 48rpx;
  background: #CCFF00;
  border-radius: 8rpx;
  opacity: 0.1;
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
  color: #F1F1F1;
}

.lc-tag {
  font-size: 20rpx;
  background: rgba(204, 255, 0, 0.15);
  color: #CCFF00;
  padding: 2rpx 8rpx;
  border-radius: 6rpx;
  border: 1px solid rgba(204, 255, 0, 0.3);
}

.lc-bar-bg {
  height: 8rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4rpx;
  width: 100%;
}

.lc-bar-fill {
  height: 100%;
  background: #CCFF00;
  border-radius: 4rpx;
  transition: width 0.3s;
}

.lc-pct {
  font-size: 28rpx;
  font-weight: 800;
  color: #CCFF00;
}
</style>
