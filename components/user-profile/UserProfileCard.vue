<template>
  <view class="user-profile-card">
    <!-- 二维码邀请按钮 -->
    <view class="qr-btn" @click="handleQrClick">
      <view class="qr-icon-box">
        <text class="qr-icon">⊞</text>
      </view>
      <text class="qr-text">邀请关注</text>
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
    }
  }
}
</script>

<style scoped>
.user-profile-card {
  background: #fff;
  border-radius: 48rpx 48rpx 0 0;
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

.v-top {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
  margin-bottom: 24rpx;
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
  margin-bottom: 16rpx;
}

.v-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.v-tag {
  font-size: 20rpx;
  background: #F3F4F6;
  color: #4B5563;
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
}

.v-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
}

.btn-v {
  flex: 1;
  padding: 10rpx 0;
  border-radius: 16rpx;
  font-size: 24rpx;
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
  background: #1F2937;
  color: #C4F82B;
}

.btn-followed {
  background: #374151;
  color: #fff;
}

.btn-chat {
  background: #F3F4F6;
  color: #1F2937;
}
</style>
