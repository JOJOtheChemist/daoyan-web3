<template>
  <view class="wish-wrapper">
    <scroll-view class="wish-scroll" scroll-x :show-scrollbar="false">
      <view class="wish-container">
        <view class="wish-item" v-for="(item, index) in wishList" :key="index" @click="handleWishClick(index)">
          <view class="w-icon">{{ item.icon }}</view>
          <view class="w-name">{{ item.name }}</view>
          <view class="w-cat">{{ item.category }}</view>
        </view>
      </view>
    </scroll-view>
    <view class="wish-shadow-left"></view>
    <view class="wish-shadow-right"></view>
  </view>
</template>

<script>
export default {
  name: 'WishList',
  props: {
    wishList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    handleWishClick(index) {
      this.$emit('wish-click', index)
    }
  }
}
</script>

<style scoped>
.wish-wrapper {
  position: relative;
}

.wish-scroll {
  white-space: nowrap;
  padding-bottom: 20rpx;
}

.wish-scroll::-webkit-scrollbar {
  display: none;
}

.wish-container {
  display: inline-flex;
  gap: 20rpx;
}

.wish-item {
  width: 200rpx;
  flex-shrink: 0;
  background: #121212;
  border-radius: 24rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border: 2rpx solid rgba(255, 255, 255, 0.1);
}

.wish-shadow-left {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 20rpx;
  width: 60rpx;
  background: linear-gradient(to right, rgba(5, 5, 5, 1), rgba(5, 5, 5, 0));
  pointer-events: none;
  z-index: 1;
}

.wish-shadow-right {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 20rpx;
  width: 60rpx;
  background: linear-gradient(to left, rgba(5, 5, 5, 1), rgba(5, 5, 5, 0));
  pointer-events: none;
  z-index: 1;
}

.w-icon {
  width: 72rpx;
  height: 72rpx;
  background: #1E1E1E;
  border-radius: 20rpx;
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
}

.w-name {
  font-size: 22rpx;
  font-weight: 700;
  margin-bottom: 4rpx;
  color: #F1F1F1;
}

.w-cat {
  font-size: 18rpx;
  color: #9CA3AF;
}
</style>
