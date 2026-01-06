<template>
  <view class="profile-card">
    <!-- 用户信息顶部 -->
    <view class="v-top" @click="handleProfileClick">
      <view class="avatar-box">
        <image :src="userInfo.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest'" class="avatar" mode="aspectFill"></image>
        <view class="pro-badge">{{ userInfo.level || 'GUEST' }}</view>
      </view>
      <view class="v-info">
        <view class="v-name">
          {{ userInfo.name || '点击登录' }}
          <view class="edit-btn-inline" @click.stop="goEditProfile">
              <text class="edit-icon">✎</text>
              <text class="edit-text">完善资料</text>
          </view>
        </view>
        
        <view class="v-badges-row" v-if="isMember">
            <text v-if="isMember" class="vip-badge">VIP 会员</text>
        </view>

        <view class="v-bio">{{ userInfo.bio || '登录后开启更多精彩功能' }}</view>
        <!-- 认领入口 -->
        <view v-if="userInfo.name && !userInfo.guest_id" class="claim-entry" @click.stop="goClaim">
          <text class="claim-label">您还未认领正式嘉宾身份 </text>
          <text class="claim-link">立即前往认领 →</text>
        </view>
      </view>
    </view>
    
    <!-- 标签行 -->
    <view class="v-tags">
      <text v-if="userInfo.badge" class="v-tag active-tag">{{ userInfo.badge }}</text>
      <text class="v-tag" v-for="(tag, index) in userInfo.tags" :key="index">{{ tag }}</text>
    </view>
    
    <!-- 二维码邀请按钮 -->
    
    <!-- 二维码邀请按钮 -->
    <view class="qr-btn" @click="handleQrClick">
      <view class="qr-icon-box">
        <image v-if="qrCode" :src="qrCode" class="qr-img" mode="aspectFill" />
        <view v-else class="qr-icon-simple"></view>
      </view>
      <text class="qr-text">{{ qrCode ? '点击预览' : '点击生成\n邀请码' }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ProfileCard',
  props: {
    userInfo: {
      type: Object,
      default: () => ({})
    },
    qrCode: {
      type: String,
      default: ''
    },
    isMember: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleProfileClick() {
      if (!this.userInfo.name) {
        uni.navigateTo({
          url: '/pages/login-entry/index'
        })
      } else if (this.userInfo.uid || this.userInfo._id) {
        uni.navigateTo({
          url: `/pages/user-profile/user-profile?id=${this.userInfo.uid || this.userInfo._id}`
        })
      }
    },
    handleQrClick() {
      this.$emit('qr-click')
    },
    goClaim() {
      uni.navigateTo({
        url: '/pages/debug/guest-claim'
      })
    },
    goMembership() {
      uni.navigateTo({
        url: '/pages/profile/membership-pay'
      })
    },
    goEditProfile() {
      uni.navigateTo({
        url: '/pages/profile/edit-profile'
      })
    }
  }
}
</script>

<style scoped>
.profile-card {
  background: transparent;
  border-radius: 48rpx 48rpx 0 0;
  padding: 40rpx 40rpx 8rpx 40rpx;
  margin-bottom: 0;
  box-shadow: none;
  position: relative;
  z-index: 1;
}

.v-top {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
  margin-bottom: 8rpx;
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
  margin-bottom: 4rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-wrap: wrap;
}

.v-badges-row {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-bottom: 8rpx;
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

.vip-badge {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: #000000;
  font-size: 18rpx;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  font-weight: 800;
  margin-left: 0;
  box-shadow: 0 0 10rpx rgba(255, 215, 0, 0.4);
}

.v-bio {
  font-size: 24rpx;
  color: #9CA3AF;
  line-height: 1.5;
  margin-bottom: 8rpx;
}

.vip-entry {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(204, 255, 0, 0.1);
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  border: 1px solid rgba(204, 255, 0, 0.3);
  width: fit-content;
  margin-bottom: 12rpx;
}

.vip-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.6);
}

.vip-link {
  font-size: 20rpx;
  color: #CCFF00;
  font-weight: 700;
}

.qr-icon-simple {
  width: 40rpx;
  height: 40rpx;
  border: 4rpx solid #CCFF00;
  border-radius: 8rpx;
}

.claim-entry {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(108, 93, 211, 0.1);
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  border: 1px solid rgba(108, 93, 211, 0.3);
  width: fit-content;
}

.claim-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.6);
}

.claim-link {
  font-size: 20rpx;
  color: #6C5DD3;
  font-weight: 700;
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
  background: rgba(204, 255, 0, 0.1);
  color: #CCFF00;
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
  border: 1px solid rgba(204, 255, 0, 0.2);
}

.active-tag {
  background: rgba(204, 255, 0, 0.2);
  border: 1px solid rgba(204, 255, 0, 0.4);
}

.qr-btn {
  position: absolute;
  top: 56rpx;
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
  overflow: hidden;
}

.qr-img {
  width: 100%;
  height: 100%;
}

.qr-icon {
  font-size: 48rpx;
  color: #CCFF00;
}

.qr-text {
  font-size: 16rpx;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 600;
  text-align: center;
  line-height: 1.2;
}

.edit-btn-inline {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(255, 255, 255, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 30rpx;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.edit-icon {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.8);
}
.edit-text {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}
</style>
