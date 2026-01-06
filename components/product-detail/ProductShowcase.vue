<template>
  <view class="section">
    <view class="sec-header">
      <view class="sec-title-group">
        <view class="sec-dot"></view>
        <text class="sec-title">产品介绍</text>
      </view>
    </view>
    
    <view class="showcase-card">
      <view class="showcase-visual" :style="{ height: expanded ? '320rpx' : '320rpx' }">
        <image v-if="visualImage" :src="visualImage" mode="aspectFill" class="visual-image" />
        <view class="visual-overlay" v-if="visualImage"></view>
      </view>
      
      <view class="showcase-content">
        <view class="intro-wrapper">
          <view :class="['intro-container', expanded ? 'expanded' : '']">
            <view class="feature-section" v-if="features && features.length > 0">
              <text class="feature-section-title">核心特征</text>
              <view class="feature-grid">
                <view 
                  v-for="(feature, index) in features" 
                  :key="index" 
                  :class="['feature-box', feature.style]"
                >
                  <view v-if="feature.badge" class="fb-badge">{{ feature.badge }}</view>
                  <view class="fb-content">
                    <view class="fb-title-row">
                      <text class="fb-title">{{ feature.title }}</text>
                      <text v-if="feature.icon" class="fb-icon">{{ feature.icon }}</text>
                    </view>
                    <text class="fb-sub">{{ feature.description }}</text>
                  </view>
                </view>
              </view>
            </view>
            
            <text class="showcase-desc">{{ introduction }}</text>
            
            <view v-if="expanded" class="more-content">
              <text class="showcase-desc">{{ moreDescription }}</text>
            </view>
          </view>
          
          <!-- 展开/收起按钮 -->
          <view class="load-more-overlay" @tap="toggleExpand">
            <view class="toggle-content">
              <text class="toggle-text">{{ expanded ? '点击收起' : '点击加载更多' }}</text>
              <text class="toggle-btn" :style="{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }">↓</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'product-showcase',
  props: {
    features: {
      type: Array,
      default: () => [
        { title: '高效结算', description: '毫秒级自动计价，大幅提升食堂通过效率。', style: 'fb-purple' },
        { title: '数据追踪', description: '实时监控食材消耗，智能优化备菜计划。', style: 'fb-green' },
        { title: '多维支付', description: '支持人脸、扫码等多种支付方式，无感结账。', style: 'fb-green' },
        { title: '营养健康', description: '为用户提供精准营养分析，助力科学膳食。', style: 'fb-purple' }
      ]
    },
    introduction: {
      type: String,
      default: 'DreamCanvas 是一款专为专业设计师打造的 AI 辅助工具。不同于普通的文生图工具,我们专注于可编辑的矢量图形生成与 UI 资产管理,帮助设计团队将创意从概念草图无缝转化为生产级的设计稿。'
    },
    moreDescription: {
      type: String,
      default: '通过独有的 Vector-GAN 模型，直接生成可编辑的 SVG 节点，让设计稿无缝衔接开发。支持多人实时共享资产，Figma 插件直连，海报级分辨率导出，细节纤毫毕现。'
    },
    visualImage: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      expanded: false
    }
  },
  methods: {
    toggleExpand() {
      this.expanded = !this.expanded;
    }
  }
}
</script>

<style scoped>
.section {
  padding: 0 40rpx;
  margin-bottom: 24rpx;
}

.sec-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.sec-title-group {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.sec-dot {
  width: 12rpx;
  height: 36rpx;
  background: #CCFF00;
  border-radius: 8rpx;
}

.sec-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #F1F1F1;
}

.showcase-card {
  background: #121212;
  border-radius: 48rpx;
  overflow: hidden;
  box-shadow: 0 20rpx 60rpx rgba(0,0,0,0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.showcase-visual {
  position: relative;
  background: radial-gradient(circle at 10% 20%, #2D1B69 0%, #121212 90%);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: height 0.3s ease;
}

.visual-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.visual-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(18,18,18,0.3) 0%, rgba(18,18,18,0.7) 100%);
  z-index: 2;
}

.floating-ui {
  width: 80%;
  height: 180rpx;
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(10px);
  border-radius: 32rpx;
  border: 1px solid rgba(255,255,255,0.1);
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx;
  transform: rotate(-2deg) translateY(10px);
}

.ui-icon {
  width: 80rpx;
  height: 80rpx;
  background: #6C5DD3;
  border-radius: 20rpx;
}

.ui-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.ui-line {
  height: 12rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8rpx;
}

.showcase-content {
  padding: 24rpx 40rpx 0;
}

.intro-wrapper {
  position: relative;
}

.intro-container {
  max-height: 240rpx;
  overflow: hidden;
  transition: max-height 0.3s ease;
  padding-bottom: 30rpx;
}

.intro-container.expanded {
  max-height: 4000rpx;
}

.feature-section {
  margin-bottom: 20rpx;
}

.feature-section-title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  margin-bottom: 20rpx;
  color: #F1F1F1;
}

.feature-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}

.feature-box {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 32rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 160rpx;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.fb-purple {
  background: linear-gradient(135deg, rgba(108, 93, 211, 0.1) 0%, rgba(108, 93, 211, 0.05) 100%);
  border-color: rgba(108, 93, 211, 0.2);
}

.fb-green {
  background: linear-gradient(135deg, rgba(204, 255, 0, 0.1) 0%, rgba(204, 255, 0, 0.05) 100%);
  border-color: rgba(204, 255, 0, 0.2);
}

.fb-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #CCFF00;
  color: #121212;
  font-size: 16rpx;
  font-weight: 700;
  padding: 4rpx 10rpx;
  border-radius: 0 0 0 12rpx;
}

.fb-title-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 12rpx;
}

.fb-title {
  font-size: 24rpx;
  font-weight: 800;
  color: #F1F1F1;
}

.fb-icon {
  font-size: 28rpx;
  margin-left: auto;
}

.fb-sub {
  font-size: 20rpx;
  color: rgba(241, 241, 241, 0.6);
  line-height: 1.3;
}

.showcase-desc {
  display: block;
  font-size: 28rpx;
  color: rgba(241, 241, 241, 0.8);
  line-height: 1.6;
  text-align: justify;
}

.more-content {
  margin-top: 32rpx;
}

.load-more-overlay {
  position: absolute;
  bottom: 0;
  left: -40rpx;
  right: -40rpx;
  height: 100rpx;
  background: linear-gradient(to bottom, rgba(18, 18, 18, 0) 0%, rgba(18, 18, 18, 0.95) 30%, rgba(18, 18, 18, 1) 80%);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 16rpx;
}

.toggle-content {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.toggle-text {
  font-size: 24rpx;
  color: rgba(241, 241, 241, 0.5);
  font-weight: 600;
}

.toggle-btn {
  color: #CCFF00;
  font-size: 32rpx;
  transition: transform 0.3s;
}
</style>
