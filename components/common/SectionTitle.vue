<template>
  <view class="section-title" :style="customStyle">
    {{ title }}
  </view>
</template>

<script>
export default {
  name: 'SectionTitle',
  props: {
    title: {
      type: String,
      required: true
    },
    customStyle: {
      type: Object,
      default: () => ({})
    }
  }
}
</script>

<style scoped>
.section-title {
  font-size: 28rpx;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-between;
}
</style>
