<template>
  <view class="review-list">
    <!-- 评价列表 -->
    <view v-if="reviewList && reviewList.length > 0" class="reviews-container">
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
    
    <!-- 空状态 -->
    <view v-else class="empty-state">
      <text class="empty-text">暂无评价</text>
      <text class="empty-hint">体验活动或产品后快来发表评价吧</text>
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

.reviews-container {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.my-review-card {
  background: rgba(18, 18, 18, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 40rpx;
  padding: 32rpx;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 4rpx 30rpx rgba(0, 0, 0, 0.3);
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
  color: #9CA3AF;
}

.mr-icon {
  width: 32rpx;
  height: 32rpx;
  border-radius: 8rpx;
  background: #1E1E1E;
}

.mr-stars {
  color: #F59E0B;
  font-size: 24rpx;
  letter-spacing: 2rpx;
}

.mr-text {
  font-size: 26rpx;
  color: #D1D5DB;
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.mr-footer {
  border-top: 2rpx dashed rgba(255, 255, 255, 0.05);
  padding-top: 20rpx;
  font-size: 22rpx;
  color: #6B7280;
  display: flex;
  justify-content: space-between;
}

.empty-state {
  text-align: center;
  padding: 100rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #64748b;
  font-weight: 600;
}

.empty-hint {
  font-size: 24rpx;
  color: #475569;
}
</style>
