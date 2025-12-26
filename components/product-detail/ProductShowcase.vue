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
  background: #C4F82B;
  border-radius: 8rpx;
}

.sec-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #1F2937;
}

.showcase-card {
  background: #FFFFFF;
  border-radius: 48rpx;
  overflow: hidden;
  box-shadow: 0 20rpx 60rpx rgba(0,0,0,0.03);
  border: 1px solid #F3F4F6;
}

.showcase-visual {
  position: relative;
  background: radial-gradient(circle at 10% 20%, #F3E8FF 0%, #F3F4F8 90%);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: height 0.3s ease;
}

.floating-ui {
  width: 80%;
  height: 180rpx;
  background: rgba(255,255,255,0.6);
  backdrop-filter: blur(10px);
  border-radius: 32rpx;
  border: 1px solid rgba(255,255,255,0.8);
  box-shadow: 0 16rpx 40rpx rgba(108, 93, 211, 0.1);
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
  background: #E5E7EB;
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
  color: #1F2937;
}

.feature-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}

.feature-box {
  background: #FFFFFF;
  border-radius: 32rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 160rpx;
  position: relative;
  overflow: hidden;
  border: 1px solid transparent;
}

.fb-purple {
  background: linear-gradient(135deg, #FFFFFF 0%, #FAF5FF 100%);
  border-color: #F3E8FF;
}

.fb-green {
  background: linear-gradient(135deg, #FFFFFF 0%, #F7FEE7 100%);
  border-color: #ECFCCB;
}

.fb-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #C4F82B;
  color: #1F2937;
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
  color: #1F2937;
}

.fb-icon {
  font-size: 28rpx;
}

.fb-sub {
  font-size: 20rpx;
  color: #6B7280;
  line-height: 1.3;
}

.showcase-desc {
  display: block;
  font-size: 28rpx;
  color: #4B5563;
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
  background: linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 30%, rgba(255,255,255,1) 80%);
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
  color: #6B7280;
  font-weight: 600;
}

.toggle-btn {
  color: #6C5DD3;
  font-size: 32rpx;
  transition: transform 0.3s;
}
</style>
