<template>
  <view class="user-profile-card">
    <!-- 二维码邀请按钮 -->
    <!-- 二维码邀请按钮 -->
    <view class="qr-btn" @click="handleQrClick">
      <view class="qr-icon-box">
        <image v-if="qrCode" :src="qrCode" class="qr-img" mode="aspectFill" @error="handleQrError" />
        <text v-else class="qr-icon">⊞</text>
      </view>
      <text class="qr-text">{{ qrCode ? '查看二维码' : '点击生成\n邀请码' }}</text>
    </view>

    <!-- 用户信息顶部 -->
    <view class="v-top">
      <view class="avatar-box">
        <image :src="userInfo.avatar" class="avatar" mode="aspectFill"></image>
        <view class="pro-badge">{{ userInfo.level }}</view>
      </view>
      <view class="v-info">
        <view class="v-name">
          {{ userInfo.name }}
          <text v-if="userInfo.badge" class="v-badge">{{ userInfo.badge }}</text>
        </view>
        <view class="v-uid" v-if="userInfo.uid" style="font-size: 20rpx; color: rgba(255,255,255,0.4); margin-bottom: 8rpx;">
          邀请码: {{ userInfo.uid.substring(userInfo.uid.length - 6).toUpperCase() }}
        </view>
        <view class="v-bio">{{ userInfo.bio }}</view>
        <view class="v-tags">
          <text class="v-tag" v-for="(tag, index) in userInfo.tags" :key="index">{{ tag }}</text>
        </view>
      </view>
    </view>

    <!-- 关注/私信按钮组 -->
    <view class="v-actions">
      <button 
        class="btn-v btn-follow-main" 
        :class="{ 'btn-followed': isFollowed }"
        @click="handleFollow"
      >
        <text v-if="!isFollowed">+</text> {{ isFollowed ? '✓ 已关注' : '关注' }}
      </button>
      <button class="btn-v btn-chat" @click="handleChat">
        <text>💬</text> 私信
      </button>
    </view>
  </view>
</template>

<script>
export default {
  name: 'UserProfileCard',
  props: {
    userInfo: {
      type: Object,
      default: () => ({
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
        level: 'LV.5',
        name: 'Alex.X',
        badge: 'PRO',
        bio: 'DreamCanvas 创始人 / Web3 建设者 👾',
        tags: ['AI赛道', '连续创业者']
      })
    },
    isFollowed: {
      type: Boolean,
      default: false
    },
    qrCode: {
      type: String,
      default: ''
    }
  },
  methods: {
    handleQrClick() {
      this.$emit('qr-click')
    },
    handleFollow() {
      this.$emit('follow-click')
    },
    handleChat() {
      this.$emit('chat-click')
    },
    handleQrError(e) {
      console.error('QR Image Load Error:', e)
      // If image fails to load, maybe it's an invalid URL, clear it
      // this.$emit('update:qrCode', '') 
    }
  }
}
</script>

<style scoped>
.user-profile-card {
  background: transparent;
  padding: 48rpx 40rpx 32rpx 40rpx;
  position: relative;
}

.qr-btn {
  position: absolute;
  top: 40rpx;
  right: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  z-index: 10;
}

.qr-icon-box {
  width: 88rpx;
  height: 88rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  overflow: hidden;
}

.qr-img {
  width: 100%;
  height: 100%;
}

.qr-icon-box:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.12);
}

.qr-icon {
  font-size: 40rpx;
  color: rgba(255, 255, 255, 0.7);
}

.qr-text {
  font-size: 16rpx;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 600;
  text-align: center;
  line-height: 1.2;
}

.v-top {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
  margin-bottom: 32rpx;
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
  border: 4rpx solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.3);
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
  border: 3rpx solid #1E1E1E;
}

.v-info {
  flex: 1;
  min-width: 0;
}

.v-name {
  font-size: 38rpx;
  font-weight: 800;
  color: #fff;
  margin-bottom: 8rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-wrap: wrap;
  text-shadow: 0 2rpx 10rpx rgba(0,0,0,0.5);
}

.v-badge {
  background: rgba(108, 93, 211, 0.2);
  color: #A78BFA;
  border: 1px solid rgba(108, 93, 211, 0.3);
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-weight: 700;
}

.v-bio {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.v-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.v-tag {
  font-size: 20rpx;
  background: rgba(204, 255, 0, 0.1);
  color: #F9C830;
  padding: 6rpx 16rpx;
  border-radius: 12rpx;
  border: 1px solid rgba(204, 255, 0, 0.2);
}

.v-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
}

.btn-v {
  flex: 1;
  padding: 18rpx 0;
  border-radius: 16rpx;
  font-size: 26rpx;
  font-weight: 700;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  transition: transform 0.1s;
}

.btn-v::after {
  border: none;
}

.btn-follow-main {
  background: #C4F82B;
  color: #000;
}

.btn-follow-main.btn-followed {
  background: rgba(255, 255, 255, 0.12) !important;
  color: rgba(255, 255, 255, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.btn-chat {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.btn-v:active {
  transform: scale(0.98);
}
</style>
