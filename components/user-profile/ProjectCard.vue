<template>
  <view class="project-card">
    <view class="pj-body" @click="handleProjectClick">
      <view class="pj-arrow">→</view>
      <view class="pj-head">
        <view class="pj-icon" :style="{ background: project.iconBg }"></view>
        <view class="pj-title-wrap">
          <view class="pj-name">{{ project.name }}</view>
          <text class="pj-role">{{ project.role }}</text>
        </view>
      </view>
      <view class="pj-desc">{{ project.description }}</view>
    </view>
    <view class="pj-actions">
      <button class="pj-btn btn-bp" @click.stop="handleBpRequest">
        获取 BP
      </button>
      <button class="pj-btn btn-roadshow" @click.stop="handleRoadshow">
        预约路演
      </button>
      <button class="pj-btn" @click.stop="handleBusiness">
        商务对接
      </button>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ProjectCard',
  props: {
    project: {
      type: Object,
      default: () => ({
        id: '1',
        name: 'DreamCanvas',
        role: 'Founder',
        description: '专为设计师打造的 AI 灵感生成工作台。',
        iconBg: '#E0C3FC'
      })
    }
  },
  methods: {
    handleProjectClick() {
      this.$emit('project-click', this.project)
    },
    handleBpRequest() {
      this.$emit('bp-request', this.project)
    },
    handleRoadshow() {
      this.$emit('roadshow-request', this.project)
    },
    handleBusiness() {
      this.$emit('business-request', this.project)
    }
  }
}
</script>

<style scoped>
.project-card {
  background: #fff;
  border-radius: 40rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.04);
  border: 2rpx solid rgba(0, 0, 0, 0.02);
}

.pj-body {
  padding: 40rpx;
  position: relative;
}

.pj-arrow {
  position: absolute;
  top: 40rpx;
  right: 40rpx;
  color: #E5E7EB;
  font-size: 32rpx;
}

.pj-head {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 20rpx;
}

.pj-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
}

.pj-title-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
}

.pj-name {
  font-size: 32rpx;
  font-weight: 800;
  color: #1F2937;
}

.pj-role {
  font-size: 20rpx;
  color: #6B7280;
  background: #F3F4F6;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.pj-desc {
  font-size: 24rpx;
  color: #6B7280;
  line-height: 1.5;
}

.pj-actions {
  background: #F9FAFB;
  padding: 24rpx 40rpx;
  border-top: 2rpx solid #F3F4F6;
  display: flex;
  gap: 20rpx;
}

.pj-btn {
  flex: 1;
  padding: 10rpx 0;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 700;
  border: 2rpx solid #E5E7EB;
  background: #fff;
  color: #1F2937;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.pj-btn::after {
  border: none;
}

.btn-bp {
  border-color: #1F2937;
  color: #1F2937;
}

.btn-roadshow {
  border-color: transparent;
  background: #F3E8FF;
  color: #6C5DD3;
}
</style>
