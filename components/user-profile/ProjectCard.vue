<template>
  <view class="project-card">
    <view class="pj-body" @click="handleProjectClick">
      <view class="pj-arrow">→</view>
      <view class="pj-head">
        <view class="pj-icon" :style="{ background: project.iconBg }">
          <image v-if="project.logo" :src="project.logo" mode="aspectFill" class="pj-logo"></image>
          <text v-else class="pj-logo-text">{{ getLogoPlaceholder(project.name) }}</text>
        </view>
        <view class="pj-title-wrap">
          <view class="pj-name">{{ project.name }}</view>
          <text class="pj-role">{{ project.role }}</text>
        </view>
      </view>
      <view class="pj-desc">{{ project.description }}</view>
    </view>
    <view class="pj-actions">
      <button 
        class="pj-btn btn-bp" 
        :class="bpButtonClass"
        :disabled="bpButtonDisabled"
        @click.stop="handleBpRequest"
      >
        {{ bpButtonText }}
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
    },
    bpStatus: {
      type: String,
      default: 'none', // none, pending, approved, no-bp
      validator: (value) => ['none', 'pending', 'approved', 'no-bp'].includes(value)
    }
  },
  computed: {
    bpButtonText() {
      const statusMap = {
        'none': '申请查看 BP',
        'pending': '已申请 BP',
        'approved': '查看 BP',
        'no-bp': '暂无 BP'
      }
      return statusMap[this.bpStatus] || '申请查看 BP'
    },
    bpButtonClass() {
      return {
        'btn-bp-pending': this.bpStatus === 'pending',
        'btn-bp-approved': this.bpStatus === 'approved',
        'btn-bp-disabled': this.bpStatus === 'no-bp'
      }
    },
    bpButtonDisabled() {
      return this.bpStatus === 'pending' || this.bpStatus === 'no-bp'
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
    },
    getLogoPlaceholder(name) {
      if (!name) return 'PJ'
      return name.substring(0, 1).toUpperCase()
    }
  }
}
</script>

<style scoped>
.project-card {
  background: rgba(18, 18, 18, 0.6);
  backdrop-filter: blur(12px);
  border-radius: 40rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.pj-body {
  padding: 40rpx;
  position: relative;
}

.pj-arrow {
  position: absolute;
  top: 40rpx;
  right: 40rpx;
  color: rgba(255, 255, 255, 0.15);
  font-size: 32rpx;
}

.pj-head {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.pj-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.pj-logo {
  width: 100%;
  height: 100%;
}

.pj-logo-text {
  font-size: 36rpx;
  font-weight: 800;
  color: #fff;
  opacity: 0.9;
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
  color: #fff;
  letter-spacing: 1rpx;
}

.pj-role {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.pj-desc {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.6;
}

.pj-actions {
  background: rgba(255, 255, 255, 0.02);
  padding: 24rpx 40rpx;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  gap: 20rpx;
}

.pj-btn {
  flex: 1;
  padding: 14rpx 0;
  border-radius: 12rpx;
  font-size: 22rpx;
  font-weight: 700;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  transition: all 0.2s;
}

.pj-btn::after {
  border: none;
}

.btn-bp {
  border-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.btn-bp-pending {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.4);
}

.btn-bp-approved {
  border-color: rgba(204, 255, 0, 0.4);
  background: rgba(204, 255, 0, 0.15);
  color: #F9C830;
}

.btn-bp-disabled {
  border-color: rgba(255, 255, 255, 0.05);
  background: transparent;
  color: rgba(255, 255, 255, 0.3);
}

.btn-roadshow {
  border-color: rgba(108, 93, 211, 0.4);
  background: rgba(108, 93, 211, 0.15);
  color: #A78BFA;
}

.pj-btn:active {
  transform: scale(0.98);
  opacity: 0.8;
}

.pj-btn:disabled {
  transform: none;
  opacity: 0.6;
}
</style>
