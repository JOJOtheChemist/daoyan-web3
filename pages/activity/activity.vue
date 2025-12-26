<template>
  <view class="page">
    <view class="container">
      <view class="header">
        <text class="title">精彩活动</text>
      </view>
      
      <view class="placeholder">
        <text class="placeholder-text">活动列表开发中...</text>
      </view>
    </view>
    <NightBottomBar :activeTab="1" />
  </view>
</template>

<script>
import NightBottomBar from '@/components/night/NightBottomBar.vue'
export default {
  components: {
    NightBottomBar
  },
  data() {
    return {}
  },
  onShow() {
    uni.hideTabBar()
  },
  methods: {}
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F3F4F8;
  padding-bottom: 240rpx;
  box-sizing: border-box;
}

.container {
  padding: 40rpx;
}

.header {
  margin-bottom: 40rpx;
}

.title {
  display: block;
  font-size: 44rpx;
  font-weight: 800;
  color: #1F2937;
}

.placeholder {
  padding: 120rpx 40rpx;
  text-align: center;
}

.placeholder-text {
  font-size: 28rpx;
  color: #9CA3AF;
}
</style>
