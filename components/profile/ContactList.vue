<template>
  <view class="contact-wrapper">
    <scroll-view :class="['contact-scroll', alignLeft ? 'align-left' : '']" scroll-x enhanced :show-scrollbar="false">
      <view v-if="showWechat" class="contact-pill cp-wechat" @click="handleContactClick(0, '微信 ID')">
        <text>💬</text> 微信 <text class="cp-lock-icon">🔒</text>
      </view>
      
      <view class="contact-pill" v-for="(contact, index) in contacts" :key="index" @click="handleContactClick(showWechat ? index + 1 : index, contact.label)">
        <text>{{ contact.icon }}</text> {{ contact.label }}
      </view>
    </scroll-view>
    <view v-if="!alignLeft" :class="['shadow-left', transparentBg ? 'shadow-transparent' : '']" ></view>
    <view :class="['shadow-right', transparentBg ? 'shadow-transparent' : '']"></view>
  </view>
</template>

<script>
export default {
  name: 'ContactList',
  props: {
    contacts: {
      type: Array,
      default: () => [
        { icon: '📧', label: 'zhang@ai.com' },
        { icon: '🌐', label: '个人站' },
        { icon: '𝕏', label: 'Twitter' },
        { icon: '📱', label: '小红书' },
        { icon: '🎵', label: '抖音' },
        { icon: '👾', label: 'GitHub' },
        { icon: '💼', label: 'LinkedIn' }
      ]
    },
    showWechat: {
      type: Boolean,
      default: true
    },
    transparentBg: {
      type: Boolean,
      default: false
    },
    alignLeft: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleContactClick(index, label) {
      this.$emit('contact-click', { index, label })
    }
  }
}
</script>

<style scoped>
.contact-wrapper {
  position: relative;
  overflow: hidden;
}

.contact-scroll {
  display: flex;
  gap: 20rpx;
  overflow-x: auto;
  white-space: nowrap;
  padding: 0 40rpx 12rpx 40rpx;
}

.contact-scroll::-webkit-scrollbar {
  display: none;
}

.shadow-left {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 12rpx;
  width: 60rpx;
  background: linear-gradient(to right, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0));
  pointer-events: none;
  z-index: 1;
}

.shadow-right {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 12rpx;
  width: 60rpx;
  background: linear-gradient(to left, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0));
  pointer-events: none;
  z-index: 1;
}

.contact-pill {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  background: #fff;
  border: 2rpx solid #E5E7EB;
  padding: 20rpx 32rpx;
  border-radius: 198rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #1F2937;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
  transition: all 0.2s;
}

.cp-wechat {
  border-color: #07C160;
  color: #07C160;
  background: rgba(7, 193, 96, 0.05);
}

.cp-lock-icon {
  font-size: 20rpx;
  margin-left: 4rpx;
}

/* 透明背景模式的阴影 */
.shadow-transparent.shadow-left {
  background: linear-gradient(to right, rgba(243, 244, 248, 1), rgba(243, 244, 248, 0));
}

.shadow-transparent.shadow-right {
  background: linear-gradient(to left, rgba(243, 244, 248, 1), rgba(243, 244, 248, 0));
}

/* 左侧对齐模式 */
.contact-scroll.align-left {
  padding-left: 0;
}
</style>
