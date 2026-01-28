<template>
  <view class="ticket-card">
    <view class="t-top">
      <view class="t-tag" :style="{ background: ticket.tagBg, color: ticket.tagColor }">
        {{ ticket.tag }}
      </view>
      <view class="t-title">{{ ticket.title }}</view>
      <view class="t-time">{{ ticket.time }}</view>
      <view class="t-loc">📍 {{ ticket.location }}</view>
    </view>
    <view class="ticket-split"></view>
    <view class="t-bottom">
      <view class="t-id">TICKET ID: {{ ticket.ticketId }}</view>
      <view class="btn-qr" @click="handleQrClick">🔳</view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'TicketCard',
  props: {
    ticket: {
      type: Object,
      required: true
    }
  },
  methods: {
    handleQrClick() {
      this.$emit('qr-click', this.ticket)
    }
  }
}
</script>

<style scoped>
.ticket-card {
  width: 480rpx;
  flex-shrink: 0;
  background: #121212;
  border-radius: 32rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.5);
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.ticket-card::after {
  content: '';
  position: absolute;
  top: 180rpx; /* 从 130rpx 增加到 180rpx，给标题更多空间 */
  left: -12rpx;
  width: 24rpx;
  height: 24rpx;
  background: #050505;
  border-radius: 50%;
}

.ticket-card::before {
  content: '';
  position: absolute;
  top: 180rpx; /* 从 130rpx 增加到 180rpx */
  right: -12rpx;
  width: 24rpx;
  height: 24rpx;
  background: #050505;
  border-radius: 50%;
}

.ticket-split {
  border-bottom: 4rpx dashed rgba(255, 255, 255, 0.1);
  margin-top: 32rpx; /* 从 24rpx 增加到 32rpx */
  margin-bottom: 24rpx;
}

.t-top {
  padding: 32rpx 32rpx 0 32rpx;
}

.t-tag {
  font-size: 20rpx;
  font-weight: 800;
  background: #E0C3FC;
  color: #6C5DD3;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  display: inline-block;
  margin-bottom: 12rpx;
}

.t-title {
  font-size: 30rpx;
  font-weight: 800;
  margin-bottom: 8rpx;
  color: #F1F1F1;
  /* 允许文字换行，最多显示2行 */
  word-wrap: break-word;
  word-break: break-all;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
  max-height: 84rpx; /* 30rpx * 1.4 * 2 ≈ 84rpx */
}

.t-time {
  font-size: 24rpx;
  color: #6C5DD3;
  font-weight: 600;
  margin-bottom: 16rpx;
}

.t-loc {
  font-size: 22rpx;
  color: #9CA3AF;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.t-bottom {
  padding: 0 32rpx 32rpx 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.t-id {
  font-size: 20rpx;
  color: #6B7280;
  font-family: monospace;
}

.btn-qr {
  width: 64rpx;
  height: 64rpx;
  background: #1F2937;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #F9C830;
  font-size: 32rpx;
}
</style>
