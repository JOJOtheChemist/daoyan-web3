<template>
  <view class="contact-wrapper">
    <scroll-view :class="['contact-scroll', alignLeft ? 'align-left' : '', noXPadding ? 'no-x-padding' : '']" scroll-x enhanced :show-scrollbar="false">
      <view 
        v-for="(contact, index) in contacts" 
        :key="index" 
        :class="['contact-pill', transparentBg ? 'glass-pill' : '', contact.type === 'wechat' ? 'cp-wechat' : '']"
        @click="handleContactClick(index, contact)"
      >
        <template v-if="contact.type === 'wechat'">
            微信 <text class="cp-lock-icon"></text>
        </template>
        <template v-else>
            <text v-if="contact.icon && contact.icon.length <= 2">{{ contact.icon }}</text> {{ contact.label }}
        </template>
      </view>
    </scroll-view>
    <view v-if="!alignLeft && !transparentBg" class="shadow-left"></view>
    <view v-if="!transparentBg" class="shadow-right"></view>
  </view>
</template>

<script>
export default {
  name: 'ContactList',
  props: {
    contacts: {
      type: Array,
      default: () => [
        { icon: '', label: 'zhang@ai.com' },
        { icon: '', label: '个人站' },
        { icon: '', label: 'Twitter' },
        { icon: '', label: '小红书' },
        { icon: '', label: '抖音' },
        { icon: '', label: 'GitHub' },
        { icon: '', label: 'LinkedIn' }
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
    },
    noXPadding: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleContactClick(index, contact) {
      this.$emit('contact-click', { index, contact })
    }
  }
}
</script>

<style scoped>
.contact-wrapper {
  position: relative;
  overflow: hidden;
  background: transparent;
  margin: 0;
  z-index: 1;
}

.contact-scroll {
  display: flex;
  gap: 20rpx;
  overflow-x: auto;
  white-space: nowrap;
  white-space: nowrap;
  padding: 0 40rpx 8rpx 40rpx;
}

.contact-scroll.no-x-padding {
  padding-left: 0;
  padding-right: 0;
}

.contact-scroll::-webkit-scrollbar {
  display: none;
}

.shadow-left {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 8rpx;
  width: 60rpx;
  background: linear-gradient(to right, #121212, transparent);
  pointer-events: none;
  z-index: 1;
}

.shadow-right {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 8rpx;
  width: 60rpx;
  background: linear-gradient(to left, #121212, transparent);
  pointer-events: none;
  z-index: 1;
}

.contact-pill {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  background: #1E1E1E;
  border: 2rpx solid rgba(255, 255, 255, 0.1);
  padding: 20rpx 32rpx;
  border-radius: 198rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #F1F1F1;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.3);
  transition: all 0.2s;
}

.cp-wechat {
  border-color: rgba(7, 193, 96, 0.3);
  color: #07C160;
  background: rgba(7, 193, 96, 0.15);
}

.glass-pill {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.glass-pill.cp-wechat {
  background: rgba(7, 193, 96, 0.1);
  border-color: rgba(7, 193, 96, 0.2);
}

.cp-lock-icon {
  width: 12rpx;
  height: 12rpx;
  background: currentColor;
  border-radius: 50%;
  margin-left: 8rpx;
  opacity: 0.5;
}


/* 左侧对齐模式 */
.contact-scroll.align-left {
  padding-left: 0;
}
</style>
