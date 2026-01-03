<template>
  <view class="back-btn" :style="buttonStyle" @click="handleClick">
    <view class="back-arrow-circle">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
      </svg>
    </view>
  </view>
</template>

<script>
export default {
  name: 'BackButton',
  props: {
    position: {
      type: Object,
      default: () => ({ top: '60rpx', left: '40rpx' })
    }
  },
  computed: {
    buttonStyle() {
      return {
        top: this.position.top || '60rpx',
        left: this.position.left || '40rpx'
      }
    }
  },
  methods: {
    handleClick() {
      this.$emit('click')
    }
  }
}
</script>

<style scoped>
.back-btn {
  position: fixed;
  z-index: 1000;
}

.back-arrow-circle {
  width: 72rpx;
  height: 72rpx;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.back-arrow-circle:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.2);
}
</style>
