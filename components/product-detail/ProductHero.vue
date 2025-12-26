<template>
  <view class="hero">
    <view class="header-top">
      <view class="app-icon">{{ productData.icon }}</view>
      <view class="app-info">
        <text class="app-name">{{ productData.name }}</text>
        <text class="app-slogan">{{ productData.slogan }}</text>
        <text class="launch-date">上线时间: {{ productData.launchDate }}</text>
      </view>
    </view>

    <scroll-view class="tag-scroll" scroll-x="true" enhanced :show-scrollbar="false">
      <view class="tag-list">
        <view 
          v-for="(tag, index) in productData.tags" 
          :key="index" 
          :class="['capsule', index === 0 ? 'cap-purple' : 'cap-gray']"
        >
          # {{ tag }}
        </view>
      </view>
    </scroll-view>

    <ContactList :contacts="productData.links" :showWechat="false" :transparentBg="true" :alignLeft="true" @contact-click="handleLinkClick" />
  </view>
</template>

<script>
import ContactList from '@/components/profile/ContactList.vue'

export default {
  name: 'product-hero',
  components: {
    ContactList
  },
  props: {
    productData: {
      type: Object,
      default: () => ({
        icon: '🎨',
        name: 'DreamCanvas',
        slogan: '为设计师打造的 AI 灵感生成工作台，让创意落地更简单。',
        launchDate: '2023.10',
        tags: ['AIGC', '生产力工具', 'SaaS', '设计师社区'],
        links: [
          { icon: '🔗', label: 'dreamcanvas.ai', url: '' },
          { icon: '💬', label: '公众号', url: '' },
          { icon: '𝕏', label: 'Twitter', url: '' },
          { icon: '℗', label: 'ProductHunt', url: '' }
        ]
      })
    }
  },
  methods: {
    handleLinkClick({ index, label }) {
      const link = this.productData.links[index];
      this.$emit('link-tap', link);
    }
  }
}
</script>

<style scoped>
.hero {
  padding: 48rpx 40rpx 0;
  background: linear-gradient(180deg, #FFFFFF 0%, #F3F4F8 100%);
  margin-bottom: 0;
}

.header-top {
  display: flex;
  gap: 32rpx;
  align-items: flex-start;
  margin-bottom: 24rpx;
}

.app-icon {
  width: 144rpx;
  height: 144rpx;
  border-radius: 40rpx;
  flex-shrink: 0;
  background: linear-gradient(135deg, #E0C3FC, #C4F82B);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64rpx;
  box-shadow: 0 16rpx 40rpx rgba(108, 93, 211, 0.15);
}

.app-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.app-name {
  font-size: 44rpx;
  font-weight: 800;
  line-height: 1.2;
  color: #1F2937;
}

.app-slogan {
  font-size: 26rpx;
  color: #6B7280;
  line-height: 1.5;
}

.launch-date {
  font-size: 24rpx;
  color: #9CA3AF;
  margin-top: 4rpx;
}

.tag-scroll {
  white-space: nowrap;
  margin-bottom: 12rpx;
}

.tag-scroll::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.tag-list {
  display: inline-flex;
  gap: 16rpx;
  padding-bottom: 8rpx;
}

.capsule {
  display: inline-block;
  padding: 10rpx 28rpx;
  border-radius: 99rpx;
  font-size: 22rpx;
  font-weight: 600;
  white-space: nowrap;
}

.cap-purple {
  background: #F3E8FF;
  color: #6C5DD3;
}

.cap-gray {
  background: #E5E7EB;
  color: #4B5563;
}

.hero >>> .contact-wrapper {
  margin: -4rpx -40rpx 0 -40rpx;
}
</style>
