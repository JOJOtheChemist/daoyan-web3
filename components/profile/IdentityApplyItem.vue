<template>
  <view class="more-functions-card" @click="handleClick">
    <view class="more-functions-left">
      <text class="more-functions-title">{{ title }}</text>
      <text class="more-functions-subtitle" v-if="subTitle">{{ subTitle }}</text>
    </view>
    <text class="more-functions-arrow">{{ actionText }}</text>
  </view>
</template>

<script>
export default {
  name: 'IdentityApplyItem',
  props: {
    title: { type: String, required: true },
    subTitle: { type: String, default: '' },
    actionText: { type: String, default: '立即申请 >' },
    path: { type: String, default: '' },
    action: { type: String, default: '' } // Optional: action name for emit
  },
  methods: {
    handleClick() {
      if (this.path) {
        uni.navigateTo({
          url: this.path
        })
      } else if (this.action) {
        this.$emit('action', this.action)
      }
    }
  }
}
</script>

<style scoped>
.more-functions-card {
  background: rgba(255, 255, 255, 0.03);
  padding: 32rpx 40rpx;
  border-radius: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1rpx solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
}

.more-functions-card:active {
  background: rgba(255, 255, 255, 0.08);
  transform: scale(0.98);
}

.more-functions-left {
  display: flex;
  flex-direction: column;
}

.more-functions-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #F1F1F1;
}

.more-functions-subtitle {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 4rpx;
}

.more-functions-arrow {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
}
</style>
