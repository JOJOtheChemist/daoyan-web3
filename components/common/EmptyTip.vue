<template>
  <view class="empty-tip">
    {{ text }}
  </view>
</template>

<script>
export default {
  name: 'EmptyTip',
  props: {
    text: {
      type: String,
      default: '暂无数据'
    }
  }
}
</script>

<style scoped>
.empty-tip {
  text-align: center;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
  padding: 40rpx 0;
}
</style>
