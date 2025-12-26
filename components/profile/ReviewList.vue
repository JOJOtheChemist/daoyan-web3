<template>
  <view class="review-list">
    <view class="my-review-card" v-for="(review, index) in reviewList" :key="index">
      <view class="mr-top">
        <view class="mr-target">
          <text>评价了</text>
          <image :src="review.targetIcon" class="mr-icon" mode="aspectFill"></image>
          <text>{{ review.targetName }}</text>
        </view>
        <view class="mr-stars">{{ review.stars }}</view>
      </view>
      <view class="mr-text">{{ review.content }}</view>
      <view class="mr-footer">
        <text>{{ review.date }}</text>
        <text>获赞 {{ review.likes }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ReviewList',
  props: {
    reviewList: {
      type: Array,
      default: () => []
    }
  }
}
</script>

<style scoped>
.review-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.my-review-card {
  background: #fff;
  border-radius: 40rpx;
  padding: 32rpx;
  border: 2rpx solid #F3F4F6;
}

.mr-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.mr-target {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: #6B7280;
}

.mr-icon {
  width: 32rpx;
  height: 32rpx;
  border-radius: 8rpx;
  background: #ddd;
}

.mr-stars {
  color: #F59E0B;
  font-size: 24rpx;
  letter-spacing: 2rpx;
}

.mr-text {
  font-size: 26rpx;
  color: #1F2937;
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.mr-footer {
  border-top: 2rpx dashed #F3F4F6;
  padding-top: 20rpx;
  font-size: 22rpx;
  color: #9CA3AF;
  display: flex;
  justify-content: space-between;
}
</style>
