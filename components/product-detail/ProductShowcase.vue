<template>
  <view class="section">
    <view class="sec-header">
      <view class="sec-title-group">
        <view class="sec-dot"></view>
        <text class="sec-title">产品介绍</text>
      </view>
    </view>
    
    <view class="showcase-card">
      <view class="showcase-visual" :style="{ height: expanded ? '320rpx' : '160rpx' }">
        <view class="floating-ui">
          <view class="ui-icon"></view>
          <view class="ui-lines">
            <view class="ui-line" style="width: 80%"></view>
            <view class="ui-line" style="width: 50%"></view>
          </view>
        </view>
      </view>
      
      <view class="showcase-content">
        <view class="intro-wrapper">
          <view :class="['intro-container', expanded ? 'expanded' : '']">
            <!-- 核心特征 -->
            <view class="feature-section">
              <text class="feature-section-title">核心特征</text>
              <view class="feature-grid">
                <view 
                  v-for="(feature, index) in features" 
                  :key="index" 
                  :class="['feature-box', feature.style]"
                >
                  <view v-if="feature.badge" class="fb-badge">{{ feature.badge }}</view>
                  <view>
                    <view class="fb-title-row">
                      <text class="fb-title">{{ feature.title }}</text>
                      <text class="fb-icon">{{ feature.icon }}</text>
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
        { title: '矢量直出', icon: '✏️', description: 'SVG 格式，节点可调，告别位图锯齿。', style: 'fb-purple', badge: 'HOT' },
        { title: '风格统一', icon: '🎨', description: '上传品牌规范，一键统一全套素材色调。', style: 'fb-green' },
        { title: 'Figma 互通', icon: '🔌', description: '插件直连，素材拖拽即用，无缝协作。', style: 'fb-green' },
        { title: '4K 超清', icon: '💎', description: '支持海报级分辨率导出，细节纤毫毕现。', style: 'fb-purple', badge: 'NEW' }
      ]
    },
    introduction: {
      type: String,
      default: 'DreamCanvas 是一款专为专业设计师打造的 AI 辅助工具。不同于普通的文生图工具,我们专注于可编辑的矢量图形生成与 UI 资产管理,帮助设计团队将创意从概念草图无缝转化为生产级的设计稿。'
    },
    moreDescription: {
      type: String,
      default: '通过独有的 Vector-GAN 模型，直接生成可编辑的 SVG 节点，让设计稿无缝衔接开发。支持多人实时共享资产，Figma 插件直连，海报级分辨率导出，细节纤毫毕现。'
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
