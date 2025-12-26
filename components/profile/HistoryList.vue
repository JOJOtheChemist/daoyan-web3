<template>
  <view class="history-wrapper">
    <scroll-view class="history-list" scroll-y :show-scrollbar="false">
      <view class="history-item" v-for="(item, index) in historyList" :key="index">
        <view class="h-date-box">
          <text class="h-day">{{ item.day }}</text>
          <text class="h-month">{{ item.month }}</text>
        </view>
        <view class="h-content">
          <view class="h-tag">{{ item.tag }}</view>
          <view class="h-title">{{ item.title }}</view>
          <view class="h-loc">{{ item.location }}</view>
          <view class="h-actions">
            <view 
              class="btn-act" 
              :class="item.reviewed ? 'act-done' : 'act-review'" 
              @click="handleReview(index)"
            >
              {{ item.reviewed ? '★ 已评价' : '✎ 去评价' }}
            </view>
            <view class="btn-act act-photo" @click="handleViewPhotos(index)">看相册</view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  name: 'HistoryList',
  props: {
    historyList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    handleReview(index) {
      this.$emit('review-click', index)
    },
    handleViewPhotos(index) {
      this.$emit('photos-click', index)
    }
  }
}
</script>

<style scoped>
.history-wrapper {
  position: relative;
  margin-bottom: 60rpx;
}

.history-wrapper::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 40rpx;
  background: linear-gradient(to bottom, #F3F4F8, transparent);
  pointer-events: none;
  z-index: 1;
}

.history-wrapper::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40rpx;
  background: linear-gradient(to top, #F3F4F8, transparent);
  pointer-events: none;
  z-index: 1;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  max-height: 360rpx;
  padding-top: 48rpx;
  padding-bottom: 32rpx;
}

.history-list::-webkit-scrollbar {
  display: none;
}

.history-item {
  display: flex;
  gap: 32rpx;
  margin-bottom: 20rpx;
}

.h-date-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 88rpx;
}

.h-day {
  font-size: 36rpx;
  font-weight: 800;
  color: #1F2937;
}

.h-month {
  font-size: 20rpx;
  color: #9CA3AF;
  text-transform: uppercase;
  font-weight: 700;
}

.h-content {
  flex: 1;
  background: #fff;
  border-radius: 32rpx;
  padding: 28rpx;
  position: relative;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
}

.h-tag {
  position: absolute;
  top: 28rpx;
  right: 28rpx;
  font-size: 20rpx;
  color: #9CA3AF;
  border: 2rpx solid #E5E7EB;
  padding: 2rpx 8rpx;
  border-radius: 8rpx;
}

.h-title {
  font-size: 28rpx;
  font-weight: 700;
  margin-bottom: 8rpx;
  padding-right: 80rpx;
}

.h-loc {
  font-size: 22rpx;
  color: #6B7280;
  margin-bottom: 20rpx;
}

.h-actions {
  display: flex;
  gap: 16rpx;
  align-items: stretch;
}

.btn-act {
  flex: 1;
  font-size: 22rpx;
  padding: 12rpx 20rpx;
  border-radius: 12rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.act-review {
  background: #1F2937;
  color: #C4F82B;
}

.act-photo {
  background: #F3F4F6;
  color: #4B5563;
}

.act-done {
  background: transparent;
  color: #9CA3AF;
}
</style>
