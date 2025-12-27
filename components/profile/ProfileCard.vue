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
  background: #121212;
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
  border: 4rpx solid rgba(204, 255, 0, 0.3);
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.5);
}

.pro-badge {
  position: absolute;
  bottom: 0;
  right: -6rpx;
  background: linear-gradient(135deg, #CCFF00 0%, #A3CC00 100%);
  color: #050505;
  font-size: 18rpx;
  font-weight: 800;
  padding: 3rpx 12rpx;
  border-radius: 198rpx;
  border: 3rpx solid #121212;
}

.v-info {
  flex: 1;
  min-width: 0;
}

.v-name {
  font-size: 38rpx;
  font-weight: 800;
  color: #F1F1F1;
  margin-bottom: 8rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-wrap: wrap;
}

.v-badge {
  background: rgba(204, 255, 0, 0.15);
  color: #CCFF00;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-weight: 700;
  border: 1px solid rgba(204, 255, 0, 0.3);
}

.v-bio {
  font-size: 24rpx;
  color: #9CA3AF;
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
  background: #1E1E1E;
  color: #D1D5DB;
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
  border: 1px solid rgba(255, 255, 255, 0.1);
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
  background: #1E1E1E;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.qr-icon {
  font-size: 48rpx;
  color: #CCFF00;
}

.qr-text {
  font-size: 18rpx;
  color: #9CA3AF;
  font-weight: 600;
}
</style>
