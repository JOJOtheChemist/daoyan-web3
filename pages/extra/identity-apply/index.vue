<template>
  <view class="page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="header-title">身份申请</text>
    </view>

    <view class="container">
      <view class="intro">
        <text class="intro-title">探索更多身份</text>
        <text class="intro-desc">解锁更多权益，共建创坛生态</text>
      </view>

      <view class="card-list">
        <!-- 学生认证 -->
        <view class="card" @click="navigateTo('/pages/extra/student-apply/index')">
          <view class="card-icon student-icon">🎓</view>
          <view class="card-content">
            <text class="card-title">学生身份</text>
            <text class="card-desc">认证学生身份，享受活动免票权益</text>
          </view>
          <view class="card-arrow">→</view>
        </view>

        <!-- 共建者 -->
        <view class="card" @click="navigateTo('/pages/co-creation/index')">
          <view class="card-icon">✨</view>
          <view class="card-content">
            <text class="card-title">共建者</text>
            <text class="card-desc">参与项目共创，成为核心贡献者</text>
          </view>
          <view class="card-arrow">→</view>
        </view>

        <!-- 嘉宾分享 -->
        <view class="card" @click="navigateTo('/pages/guest-share/index')">
          <view class="card-icon">🎙️</view>
          <view class="card-content">
            <text class="card-title">嘉宾分享</text>
            <text class="card-desc">申请成为分享嘉宾，传播观点与经验</text>
          </view>
          <view class="card-arrow">→</view>
        </view>
        
        <!-- 城市主理人 -->
        <view class="card" @click="navigateTo('/pages/city-partner/index')">
          <view class="card-icon">🌆</view>
          <view class="card-content">
            <text class="card-title">城市主理人</text>
            <text class="card-desc">运营本地社群，连接城市创新力量</text>
          </view>
          <view class="card-arrow">→</view>
        </view>

      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {}
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    navigateTo(url) {
      uni.navigateTo({ url })
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #050505;
  padding-bottom: 40rpx;
}

.header {
  padding: calc(var(--status-bar-height) + 20rpx) 30rpx 30rpx;
  display: flex;
  align-items: center;
  background: rgba(5, 5, 5, 0.9);
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  margin-right: 30rpx;
}

.back-icon {
  font-size: 32rpx;
  color: #fff;
}

.header-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
}

.container {
  padding: 40rpx;
}

.intro {
  margin-bottom: 60rpx;
}

.intro-title {
  font-size: 48rpx;
  font-weight: 800;
  color: #fff;
  display: block;
  margin-bottom: 16rpx;
}

.intro-desc {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.5);
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24rpx;
  padding: 40rpx;
  display: flex;
  align-items: center;
  transition: all 0.2s;
}

.card:active {
  transform: scale(0.98);
  background: rgba(255, 255, 255, 0.08);
}

.card-icon {
  width: 80rpx;
  height: 80rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 30rpx;
}

.student-icon {
  background: rgba(204, 255, 0, 0.1);
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
  display: block;
  margin-bottom: 8rpx;
}

.card-desc {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.5);
}

.card-arrow {
  color: rgba(255, 255, 255, 0.3);
  font-size: 32rpx;
}
</style>
