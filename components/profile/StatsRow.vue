<template>
  <view :class="['stats-row', cardMode ? 'stats-card' : '']">
    <view :class="['stat-item', stat.highlight ? 'stat-highlight' : '']" v-for="(stat, index) in stats" :key="index" @click="handleStatClick(index)">
      <text class="stat-num">{{ stat.value }}</text>
      <text class="stat-lbl">{{ stat.label }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'StatsRow',
  props: {
    stats: {
      type: Array,
      default: () => [
        { value: '12', label: '参与活动' },
        { value: '8', label: '支持产品' },
        { value: '142', label: '关注' },
        { value: '8.9k', label: '粉丝' }
      ]
    },
    cardMode: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleStatClick(index) {
      this.$emit('stat-click', index)
    }
  }
}
</script>

<style scoped>
.stats-row {
  display: flex;
  padding: 32rpx 40rpx;
  border-top: 2rpx dashed #F3F4F6;
  border-bottom: 2rpx dashed #F3F4F6;
  margin: 0;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
  padding: 0 16rpx;
}

.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 10%;
  height: 80%;
  width: 2rpx;
  background: #F3F4F6;
}

.stat-num {
  font-size: 36rpx;
  font-weight: 800;
  color: #1F2937;
  line-height: 1.2;
}

.stat-lbl {
  font-size: 20rpx;
  color: #9CA3AF;
  margin-top: 8rpx;
}

/* 卡片模式样式 */
.stats-card {
  margin: 8rpx 40rpx 32rpx 40rpx;
  padding: 32rpx 20rpx;
  background: #fff;
  border-radius: 32rpx;
  border: none;
  box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.02);
  gap: 24rpx;
}

/* 高亮样式 */
.stat-highlight {
  background: #F3E8FF;
  border-radius: 24rpx;
  padding: 16rpx 8rpx;
  margin: -16rpx -8rpx;
}

.stat-highlight .stat-num {
  color: #6C5DD3;
}

.stat-highlight .stat-lbl {
  color: #6C5DD3;
  opacity: 0.8;
}
</style>
