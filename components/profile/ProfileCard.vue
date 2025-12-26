<template>
  <view class="profile-card">
    <!-- 用户信息顶部 -->
    <view class="v-top">
      <view class="avatar-box">
        <image :src="userInfo.avatar" class="avatar" mode="aspectFill"></image>
        <view class="pro-badge">{{ userInfo.level }}</view>
      </view>
      <view class="v-info">
        <view class="v-name">
          {{ userInfo.name }}
          <text class="v-badge">{{ userInfo.badge }}</text>
        </view>
        <view class="v-bio">{{ userInfo.bio }}</view>
      </view>
    </view>
    
    <!-- 标签行 -->
    <view class="v-tags">
      <text class="v-tag" v-for="(tag, index) in userInfo.tags" :key="index">{{ tag }}</text>
    </view>
    
    <!-- 二维码邀请按钮 -->
    <view class="qr-btn" @click="handleQrClick">
      <view class="qr-icon-box">
        <text class="qr-icon">⊞</text>
      </view>
      <text class="qr-text">邀请关注</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ProfileCard',
  props: {
    userInfo: {
      type: Object,
      default: () => ({
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ZhangPM',
        level: 'LV.5',
        name: '张产品经理',
        badge: 'PRO',
        bio: 'AI 产品经理 / 关注线下活动增长 👾',
        tags: ['优质体验官', '线下活跃', 'B端体验师']
      })
    }
  },
  methods: {
    handleQrClick() {
      this.$emit('qr-click')
    }
  }
}
</script>

<style scoped>
.profile-card {
  background: #fff;
  border-radius: 48rpx 48rpx 0 0;
  padding: 48rpx 40rpx 16rpx 40rpx;
  margin-bottom: 0;
  box-shadow: none;
  position: relative;
}

.v-top {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
  margin-bottom: 20rpx;
  padding-right: 120rpx;
}

.avatar-box {
  position: relative;
  flex-shrink: 0;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid #fff;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.1);
}

.pro-badge {
  position: absolute;
  bottom: 0;
  right: -6rpx;
  background: linear-gradient(135deg, #1F2937 0%, #000 100%);
  color: #C4F82B;
  font-size: 18rpx;
  font-weight: 800;
  padding: 3rpx 12rpx;
  border-radius: 198rpx;
  border: 3rpx solid #fff;
}

.v-info {
  flex: 1;
  min-width: 0;
}

.v-name {
  font-size: 38rpx;
  font-weight: 800;
  color: #1F2937;
  margin-bottom: 8rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-wrap: wrap;
}

.v-badge {
  background: #E0E7FF;
  color: #4F46E5;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-weight: 700;
}

.v-bio {
  font-size: 24rpx;
  color: #6B7280;
  line-height: 1.5;
  margin-bottom: 0;
}

.v-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 0;
  padding-right: 120rpx;
}

.v-tag {
  font-size: 20rpx;
  background: #F3F4F6;
  color: #4B5563;
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
}

.qr-btn {
  position: absolute;
  top: 40rpx;
  right: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.qr-icon-box {
  width: 100rpx;
  height: 100rpx;
  background: #F3F4F6;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.qr-icon {
  font-size: 48rpx;
  color: rgba(31, 41, 55, 0.45);
}

.qr-text {
  font-size: 18rpx;
  color: #9CA3AF;
  font-weight: 600;
}
</style>
