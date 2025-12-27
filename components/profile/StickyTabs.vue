<template>
  <view class="sticky-tabs-wrapper">
    <view class="tabs-container">
      <view 
        class="tab-item" 
        :class="{ active: currentTab === index }" 
        v-for="(tab, index) in tabs" 
        :key="index"
        @click="handleTabClick(index)"
      >
        {{ tab.label }}
        <view class="badge-dot" v-if="tab.badge > 0">{{ tab.badge }}</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'StickyTabs',
  props: {
    tabs: {
      type: Array,
      default: () => [
        { label: '动态', badge: 0 },
        { label: '待办', badge: 3 },
        { label: '我的评价', badge: 0 }
      ]
    },
    defaultTab: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      currentTab: this.defaultTab
    }
  },
  methods: {
    handleTabClick(index) {
      this.currentTab = index
      this.$emit('tab-change', index)
    }
  }
}
</script>

<style scoped>
.sticky-tabs-wrapper {
  position: sticky;
  top: 20rpx;
  z-index: 100;
  margin-bottom: 40rpx;
}

.tabs-container {
  background: rgba(18, 18, 18, 0.9);
  backdrop-filter: blur(24rpx);
  padding: 12rpx;
  border-radius: 198rpx;
  display: flex;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.5);
  border: 2rpx solid rgba(255, 255, 255, 0.1);
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 26rpx;
  font-weight: 600;
  color: #9CA3AF;
  border-radius: 198rpx;
  position: relative;
  transition: all 0.2s;
}

.tab-item.active {
  background: #1F2937;
  color: #CCFF00;
  font-weight: 700;
  box-shadow: 0 8rpx 20rpx rgba(31, 41, 55, 0.4);
}

.badge-dot {
  position: absolute;
  top: 12rpx;
  right: 15%;
  background: #EF4444;
  color: #fff;
  font-size: 18rpx;
  padding: 2rpx 10rpx;
  border-radius: 198rpx;
  border: 4rpx solid rgba(18, 18, 18, 0.9);
}
</style>
