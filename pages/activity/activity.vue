<template>
  <view class="page">
    <view class="container">
      <!-- 1. Header & Search/Filter Section -->
      <view class="section-header">
        <view class="title-row">
          <text class="title">精彩活动</text>
          <view class="pulse-dot"></view>
        </view>
        <view class="filter-container">
          <scroll-view class="filter-scroll" scroll-x="true" show-scrollbar="false">
            <view 
              v-for="(tag, index) in tags" 
              :key="index" 
              :class="['filter-tag', activeTag === index ? 'active' : '']"
              @click="activeTag = index"
            >
              {{ tag }}
            </view>
          </scroll-view>
        </view>
      </view>
      
      <!-- 2. Vertical Activity List -->
      <view class="activity-list">
        <!-- Activity Card 1 -->
        <view class="activity-card" @click="goToActivityDetail">
          <view class="activity-img-wrap activity-bg-1">
            <view class="status-badge">热卖中</view>
          </view>
          <view class="activity-info">
            <view class="info-top">
              <text class="activity-title">未来创造者：沉浸式光影展</text>
              <text class="date">12.28 周六 · 北京 798 艺术区</text>
            </view>
            <view class="price-row">
              <view class="price-wrap">
                <text class="price-symbol">¥</text>
                <text class="price-value">199</text>
              </view>
              <button class="btn-action">立即抢票</button>
            </view>
          </view>
        </view>

        <!-- Activity Card 2 -->
        <view class="activity-card" @click="goToActivityDetail">
          <view class="activity-img-wrap activity-bg-2">
            <view class="status-badge bg-lime">免费</view>
          </view>
          <view class="activity-info">
            <view class="info-top">
              <text class="activity-title">Web3 & AI 跨界私享酒会</text>
              <text class="date">12.29 周日 · 上海 滨江中心</text>
            </view>
            <view class="price-row">
              <view class="price-wrap">
                <text class="price-value text-lime">FREE</text>
              </view>
              <button class="btn-action btn-lime">预约报名</button>
            </view>
          </view>
        </view>

        <!-- Activity Card 3 -->
        <view class="activity-card" @click="goToEventReview">
          <view class="activity-img-wrap activity-bg-3">
            <view class="status-badge">快闪</view>
          </view>
          <view class="activity-info">
            <view class="info-top">
              <text class="activity-title">创坛圣诞特别企划：Hack Night</text>
              <text class="date">12.25 今天 · 全球线上直播</text>
            </view>
            <view class="price-row">
              <view class="price-wrap">
                <text class="price-symbol">¥</text>
                <text class="price-value">99</text>
              </view>
              <button class="btn-action">精彩回顾</button>
            </view>
          </view>
        </view>

        <!-- Activity Card 4 (More content to demonstrate vertical list) -->
        <view class="activity-card" @click="goToActivityDetail">
          <view class="activity-img-wrap activity-bg-4">
            <view class="status-badge">招募中</view>
          </view>
          <view class="activity-info">
            <view class="info-top">
              <text class="activity-title">2025 全球青年黑客松 - 深圳站</text>
              <text class="date">01.15 开启 · 前海深港基金小镇</text>
            </view>
            <view class="price-row">
              <view class="price-wrap">
                <text class="price-value">申请制</text>
              </view>
              <button class="btn-action">立即申请</button>
            </view>
          </view>
        </view>
      </view>
      
      <!-- List Footer -->
      <view class="list-footer">
        <text class="footer-text">已经到底啦，更多精彩敬请期待</text>
      </view>
    </view>
    
    <!-- Custom Bottom Navigation -->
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
    return {
      activeTag: 0,
      tags: ['全部', '热门', '免费', '黑客松', '私享会', '精彩回顾']
    }
  },
  onShow() {
    uni.hideTabBar()
  },
  methods: {
    goToActivityDetail() {
      uni.navigateTo({
        url: '/pages/activity-detail/activity-detail'
      })
    },
    goToEventReview() {
      uni.navigateTo({
        url: '/pages/event-review/index'
      })
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #050505;
  padding-bottom: 240rpx;
  box-sizing: border-box;
  color: #F1F1F1;
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
}

.container {
  padding: 0 32rpx;
}

/* Header & Filter Section */
.section-header {
  padding-top: 120rpx; /* Leave space for status bar */
  padding-bottom: 40rpx;
  background: linear-gradient(to bottom, #050505, transparent);
  position: sticky;
  top: 0;
  z-index: 100;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 32rpx;
}

.title {
  font-size: 48rpx;
  font-weight: 800;
  color: #FFFFFF;
}

.pulse-dot {
  width: 12rpx;
  height: 12rpx;
  background-color: #ef4444;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

.filter-container {
  margin: 0 -32rpx;
}

.filter-scroll {
  white-space: nowrap;
  padding: 0 32rpx;
}

.filter-tag {
  display: inline-block;
  padding: 12rpx 32rpx;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999rpx;
  font-size: 26rpx;
  color: #9CA3AF;
  margin-right: 20rpx;
  transition: all 0.3s;
}

.filter-tag.active {
  background: #FFFFFF;
  color: #050505;
  border-color: #FFFFFF;
  font-weight: 700;
}

/* Activity List & Cards */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.activity-card {
  background: #121212;
  border-radius: 40rpx;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
}

.activity-img-wrap {
  width: 100%;
  height: 320rpx;
  position: relative;
}

.status-badge {
  position: absolute;
  top: 24rpx;
  left: 24rpx;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8rpx);
  color: white;
  font-size: 22rpx;
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  font-weight: 600;
}

.bg-lime { background-color: #CCFF00; color: #050505; }

/* Gradients matching home page cards */
.activity-bg-1 { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
.activity-bg-2 { background: linear-gradient(135deg, #30cfd0 0%, #330867 100%); }
.activity-bg-3 { background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); }
.activity-bg-4 { background: linear-gradient(135deg, #FF6B6B 0%, #556270 100%); }

.activity-info {
  padding: 32rpx;
}

.info-top {
  margin-bottom: 24rpx;
}

.activity-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 12rpx;
  display: block;
}

.date {
  font-size: 24rpx;
  color: #6B7280;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-wrap {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 24rpx;
  font-weight: 700;
  color: #FFFFFF;
  margin-right: 4rpx;
}

.price-value {
  font-size: 40rpx;
  font-weight: 900;
  color: #FFFFFF;
}

.text-lime { color: #CCFF00; }

.btn-action {
  margin: 0;
  background: #1E1E1E;
  color: #FFFFFF;
  font-size: 26rpx;
  font-weight: 700;
  padding: 16rpx 40rpx;
  border-radius: 999rpx;
  border: 1px solid rgba(255, 255, 255, 0.1);
  line-height: normal;
}

.btn-lime {
  background: #CCFF00;
  color: #050505;
  border: none;
}

.list-footer {
  padding: 80rpx 0;
  text-align: center;
}

.footer-text {
  font-size: 24rpx;
  color: #4B5563;
}
</style>
