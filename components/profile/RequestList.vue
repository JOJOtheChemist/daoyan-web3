<template>
  <view class="request-list">
    <view class="req-card" v-for="(req, index) in requestList" :key="index">
      <view class="req-header">
        <view class="req-user">
          <image :src="req.avatar" class="req-avatar" mode="aspectFill"></image>
          <view>
            <view class="req-name">{{ req.name }}</view>
            <view class="req-role">{{ req.role }}</view>
          </view>
        </view>
        <view class="req-time">{{ req.time }}</view>
      </view>
      
      <view class="req-content">
        <view class="req-icon">
          <text v-if="req.icon && req.icon.length <= 2">{{ req.icon }}</text>
          <view v-else class="req-icon-dot"></view>
        </view>
        <view class="req-text">
          <text class="req-text-title">{{ req.title }}</text>
          <text class="req-text-desc">{{ req.desc }}</text>
        </view>
      </view>

      <view class="req-actions">
        <button v-if="req.rejectText" class="btn-act btn-ignore" @click="handleIgnore(index)">{{ req.rejectText }}</button>
        <button class="btn-act btn-approve" @click="handleApprove(index)">{{ req.approveText }}</button>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'RequestList',
  props: {
    requestList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    handleIgnore(index) {
      this.$emit('ignore', index)
    },
    handleApprove(index) {
      this.$emit('approve', index)
    }
  }
}
</script>

<style scoped>
.request-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.req-card {
  background: rgba(18, 18, 18, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 40rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  box-shadow: 0 4rpx 30rpx rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.req-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.req-user {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.req-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(255, 255, 255, 0.1);
}

.req-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #F1F1F1;
}

.req-role {
  font-size: 22rpx;
  color: #9CA3AF;
}

.req-time {
  font-size: 20rpx;
  color: #6B7280;
}

.req-content {
  background: #1E1E1E;
  border-radius: 24rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.req-icon {
  width: 64rpx;
  height: 64rpx;
  background: #2A2A2A;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  flex-shrink: 0;
}

.req-icon-dot {
  width: 12rpx;
  height: 12rpx;
  background: #CCFF00;
  border-radius: 50%;
}

.req-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.req-text-title {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: #F1F1F1;
}

.req-text-desc {
  display: block;
  font-size: 22rpx;
  color: #9CA3AF;
}

.req-actions {
  display: flex;
  gap: 20rpx;
}

.btn-act {
  flex: 1;
  padding: 20rpx 0;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 700;
  border: none;
  background: transparent;
}

.btn-approve {
  background: #1F2937;
  color: #CCFF00;
}

.btn-ignore {
  background: #1E1E1E;
  color: #E5E7EB;
  border: 2rpx solid rgba(255, 255, 255, 0.1);
}
</style>
