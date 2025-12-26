<template>
  <view class="vip-honor-card">
    <view class="vh-top">
      <text class="vh-badge">PRO MEMBER</text>
      <text class="vh-date">EXP: {{ expireDate }}</text>
    </view>

    <view class="vh-main">
      <view class="vh-title">{{ userName }}</view>
      <view class="vh-sub">Pass Holder & Founder</view>
    </view>

    <view class="sponsor-bar">
      <image :src="sponsorAvatar" class="sponsor-avatar" mode="aspectFill"></image>
      <view class="sponsor-info">
        <text class="si-label">Gifted by / 荣誉赠送人</text>
        <text class="si-name">@{{ sponsorName }}</text>
      </view>
      <view class="sponsor-icon">🤝</view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'VipHonorCard',
  props: {
    userName: {
      type: String,
      default: 'ALEX.X'
    },
    expireDate: {
      type: String,
      default: '2025.12.31'
    },
    sponsorAvatar: {
      type: String,
      default: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sponsor'
    },
    sponsorName: {
      type: String,
      default: '您的昵称'
    }
  }
}
</script>

<style scoped>
.vip-honor-card {
  background: #1F2937;
  border-radius: 40rpx;
  padding: 40rpx;
  color: #fff;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20rpx 60rpx rgba(31, 41, 55, 0.25);
  border: 2rpx solid rgba(255, 255, 255, 0.1);
  margin: 32rpx 40rpx;
}

/* 金色流光 */
.vip-honor-card::after {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(252, 211, 77, 0.15) 0%, transparent 60%);
  pointer-events: none;
}

.vh-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 48rpx;
  position: relative;
  z-index: 1;
}

.vh-badge {
  background: linear-gradient(90deg, #FCD34D 0%, #F59E0B 100%);
  color: #1F2937;
  font-size: 20rpx;
  font-weight: 800;
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  box-shadow: 0 0 20rpx rgba(252, 211, 77, 0.4);
}

.vh-date {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.4);
  font-family: monospace;
}

.vh-main {
  text-align: center;
  margin-bottom: 24rpx;
  position: relative;
  z-index: 1;
}

.vh-title {
  font-size: 48rpx;
  font-weight: 800;
  letter-spacing: 4rpx;
  color: #fff;
  text-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.5);
}

.vh-sub {
  font-size: 22rpx;
  color: #9CA3AF;
  margin-top: 8rpx;
  letter-spacing: 2rpx;
  text-transform: uppercase;
}

.sponsor-bar {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 24rpx;
  padding: 16rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.1);
  position: relative;
  z-index: 1;
}

.sponsor-avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  border: 4rpx solid #FCD34D;
}

.sponsor-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.si-label {
  font-size: 18rpx;
  color: #FCD34D;
  font-weight: 700;
  text-transform: uppercase;
}

.si-name {
  font-size: 24rpx;
  color: #fff;
  font-weight: 600;
}

.sponsor-icon {
  font-size: 32rpx;
}
</style>
