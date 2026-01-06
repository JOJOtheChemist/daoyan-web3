<template>
  <view class="hero">
    <view class="content-wrapper">
      <view class="header-top">
        <view class="app-icon">
          <image v-if="productData.logo" :src="productData.logo" mode="aspectFill" class="app-icon-img" />
          <text v-else>{{ productData.icon }}</text>
        </view>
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

      <ContactList 
        :contacts="productData.links" 
        :showWechat="false" 
        :transparentBg="true" 
        :alignLeft="true" 
        :noXPadding="true"
        @contact-click="handleLinkClick" 
      />
    </view>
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
  margin: 0 24rpx; /* Reduced from 40rpx */
  margin-top: 20rpx;
  position: relative;
  border-radius: 40rpx;
  overflow: hidden;
  background: #121212;
}

/* Background removed, it's now on the page */

.content-wrapper {
  position: relative;
  z-index: 2;
  padding: 48rpx 32rpx 40rpx; /* Reduced padding from 40rpx */
}

/* Ensure ContactList matches text alignment without negative margins */
.content-wrapper >>> .contact-wrapper {
  margin: 0; /* Align with tags */
}

/* Override internal padding of ContactList to fit container cleanly */
.content-wrapper >>> .contact-scroll {
  padding-left: 0;
  padding-right: 0;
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
  background: linear-gradient(135deg, #6C5DD3, #CCFF00);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64rpx;
  box-shadow: 0 16rpx 40rpx rgba(108, 93, 211, 0.3);
  overflow: hidden; /* Ensure image doesn't overflow */
}

.app-icon-img {
  width: 100%;
  height: 100%;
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
  color: #F1F1F1;
}

.app-slogan {
  font-size: 26rpx;
  color: rgba(241, 241, 241, 0.7);
  line-height: 1.5;
}

.launch-date {
  font-size: 24rpx;
  color: rgba(241, 241, 241, 0.5);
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
  background: rgba(108, 93, 211, 0.2);
  color: #A594FD;
  border: 1px solid rgba(108, 93, 211, 0.3);
}

.cap-gray {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(241, 241, 241, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* Removed old contact wrapper override since it's handled above */
</style>
