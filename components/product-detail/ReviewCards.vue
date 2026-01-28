<template>
  <view class="section">
    <view class="sec-header">
      <view class="sec-title-group">
        <view class="sec-dot"></view>
        <text class="sec-title">用户评价</text>
      </view>
    </view>

    <view class="review-header-box">
      <view class="score-area">
        <text class="score-big">{{ rating.score }}</text>
        <text class="score-sub">/ {{ rating.maxScore }}</text>
        <text class="review-count">{{ rating.count }} 条评价</text>
      </view>
      <view class="btn-write-flash" @tap="handleWriteReview">
        <text class="write-icon">✎</text>
        <text>发表评价</text>
      </view>
    </view>

    <scroll-view class="review-scroll" scroll-x="true" enhanced :show-scrollbar="false">
      <view class="review-list">
        <view 
          v-for="(review, index) in reviews" 
          :key="index" 
          class="review-card"
        >
          <view class="rc-user">
            <image :src="review.avatar" class="rc-avatar"></image>
            <text class="rc-username">{{ review.username }}</text>
          </view>
          <text class="rc-stars">{{ generateStars(review.stars) }}</text>
          <text class="rc-content">{{ review.content }}</text>
          
          <!-- Image Grid -->
          <view v-if="review.images && review.images.length > 0" class="rc-images">
            <image 
              v-for="(img, imgIndex) in review.images" 
              :key="imgIndex"
              :src="img"
              class="rc-img-thumb"
              mode="aspectFill"
              @tap.stop="previewImage(review.images, imgIndex)"
            ></image>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  name: 'review-cards',
  props: {
    rating: {
      type: Object,
      default: () => ({
        score: 4.9,
        maxScore: 5.0,
        count: 1208
      })
    },
    reviews: {
      type: Array,
      default: () => [
        {
          username: '@UI_Designer_V',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=U1',
          stars: 5,
          content: '生成的矢量图质量非常高，直接省去了我 50% 的画图标时间，神器！',
          images: []
        },
        {
          username: '@Product_X',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=U2',
          stars: 4,
          content: '风格迁移功能很惊艳，但是目前的额度有点少，希望增加企业版。',
          images: []
        }
      ]
    }
  },
  methods: {
    generateStars(count) {
      const fullStars = '★'.repeat(count);
      const emptyStars = '☆'.repeat(5 - count);
      return fullStars + emptyStars;
    },
    handleWriteReview() {
      this.$emit('write-review');
    },
    previewImage(images, index) {
      uni.previewImage({
        urls: images,
        current: index
      });
    }
  }
}
</script>

<style scoped>
.section {
  padding: 0 40rpx;
  margin-bottom: 40rpx;
}

.sec-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.sec-title-group {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.sec-dot {
  width: 12rpx;
  height: 36rpx;
  background: #F9C830;
  border-radius: 8rpx;
}

.sec-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #F1F1F1;
}

.review-header-box {
  background: #121212;
  border-radius: 40rpx;
  padding: 32rpx 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
  box-shadow: 0 20rpx 60rpx rgba(0,0,0,0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.score-area {
  display: flex;
  flex-direction: column;
}

.score-big {
  font-size: 56rpx;
  font-weight: 800;
  color: #F1F1F1;
  line-height: 1;
}

.score-sub {
  font-size: 22rpx;
  color: rgba(241, 241, 241, 0.5);
  display: inline;
}

.review-count {
  font-size: 20rpx;
  color: rgba(241, 241, 241, 0.4);
  margin-top: 8rpx;
}

.btn-write-flash {
  background: #F9C830;
  color: #121212;
  padding: 20rpx 40rpx;
  border-radius: 99rpx;
  font-size: 26rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 12rpx;
  box-shadow: 0 8rpx 24rpx rgba(204, 255, 0, 0.2);
}

.write-icon {
  font-size: 28rpx;
}

.review-scroll {
  white-space: nowrap;
}

.review-scroll::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.review-list {
  display: inline-flex;
  gap: 24rpx;
  padding-bottom: 24rpx;
}

.review-card {
  min-width: 560rpx;
  max-width: 560rpx;
  background: #1E1E1E;
  border-radius: 40rpx;
  padding: 40rpx;
  border: 1px solid rgba(255, 255, 255, 0.05);
  position: relative;
  display: inline-block;
  vertical-align: top;
}

.review-card::before {
  content: '"';
  position: absolute;
  top: 20rpx;
  right: 32rpx;
  font-size: 120rpx;
  color: rgba(255, 255, 255, 0.03);
  font-family: serif;
  line-height: 1;
  pointer-events: none;
}

.rc-user {
  display: flex;
  gap: 20rpx;
  align-items: center;
  margin-bottom: 24rpx;
}

.rc-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.rc-username {
  font-weight: 700;
  font-size: 24rpx;
  color: #F1F1F1;
}

.rc-stars {
  display: block;
  color: #F9C830;
  font-size: 24rpx;
  letter-spacing: 2rpx;
  margin-bottom: 24rpx;
}

.rc-content {
  display: block;
  font-size: 26rpx;
  line-height: 1.5;
  color: rgba(241, 241, 241, 0.8);
  min-height: 80rpx;
  white-space: pre-wrap; /* Allow text wrapping */
}

.rc-images {
  margin-top: 24rpx;
  display: flex;
  gap: 16rpx;
}

.rc-img-thumb {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  border: 1px solid rgba(255,255,255,0.1);
  background: #2a2a2a;
}
</style>
