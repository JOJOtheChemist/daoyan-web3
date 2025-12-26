<template>
  <view class="bento-grid">
    <view 
      v-for="(item, index) in stats" 
      :key="index" 
      :class="['bento-card', item.highlight ? 'bc-highlight' : '']"
    >
      <text class="bc-label">{{ item.label }}</text>
      <text class="bc-val">{{ item.value }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'bento-grid',
  props: {
    stats: {
      type: Array,
      default: () => [
        { label: '活跃用户', value: '12.5K', highlight: false },
        { label: '平台评分', value: '4.9', highlight: true },
        { label: '日均使用时长', value: '38min', highlight: false },
        { label: '付费转化率', value: '18%', highlight: false }
      ]
    }
  }
}
</script>

<style scoped>
.bento-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  padding: 0 40rpx;
  margin-bottom: 32rpx;
}

.bento-card {
  background: #fff;
  border-radius: 32rpx;
  padding: 20rpx 20rpx 8rpx 20rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  height: 100rpx;
  box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.02);
}

.bc-label {
  font-size: 20rpx;
  color: #6B7280;
}

.bc-val {
  font-size: 36rpx;
  font-weight: 800;
  color: #1F2937;
}

.bc-highlight {
  background: #F3E8FF;
}

.bc-highlight .bc-val {
  color: #6C5DD3;
  font-size: 40rpx;
}
</style>
