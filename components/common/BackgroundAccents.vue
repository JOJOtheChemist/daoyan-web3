<template>
  <view class="bg-accents">
    <view class="accent-dot dot-0"></view>
    <view class="accent-dot dot-1"></view>
    <view class="accent-dot dot-2"></view>
    <view class="accent-dot dot-3"></view>
  </view>
</template>

<script>
export default {
  name: 'BackgroundAccents'
}
</script>

<style scoped>
.bg-accents {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.accent-dot {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}

.dot-0 {
  width: 600rpx;
  height: 600rpx;
  background: #6C5DD3; /* Purple Glow */
  top: -100rpx;
  left: -200rpx;
  opacity: 0.25;
}

.dot-1 {
  width: 500rpx;
  height: 500rpx;
  background: #CCFF00; /* Neon Lime */
  top: -50rpx;
  right: -100rpx;
  opacity: 0.2;
}

.dot-2 {
  width: 600rpx;
  height: 600rpx;
  background: #FF2E93; /* Hot Pink */
  top: 35%;
  left: -250rpx;
  opacity: 0.25;
}

.dot-3 {
  width: 450rpx;
  height: 450rpx;
  background: #00F0FF; /* Cyan */
  bottom: 5%;
  right: -100rpx;
  opacity: 0.2;
}
</style>
