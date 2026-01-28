<template>
  <view class="student-card">
    <view class="card-header">
      <view class="header-left">
        <text class="card-title">学生身份认证</text>
        <text class="card-subtitle">认领学生身份，享活动免票权益</text>
      </view>
      <view v-if="statusInfo.isStudent" class="status-badge approved">已认证</view>
      <view v-else-if="statusInfo.application && statusInfo.application.status === 0" class="status-badge pending">审核中</view>
      <view v-else class="status-badge none">待认证</view>
    </view>

    <!-- 已认证状态 -->
    <view v-if="statusInfo.isStudent" class="status-content">
      <view class="info-row">
        <text class="info-label">到期时间</text>
        <text class="info-value" :class="{ expired: statusInfo.isExpired }">
          {{ formatTime(statusInfo.expiryDate) }}
          <text v-if="statusInfo.isExpired" class="expiry-tag">（已过期）</text>
        </text>
      </view>
      <button v-if="statusInfo.isExpired" class="apply-btn renew" @click="handleApply">重新提交认证</button>
    </view>

    <!-- 审核中状态 -->
    <view v-else-if="statusInfo.application && statusInfo.application.status === 0" class="status-content">
      <view class="pending-box">
        <text class="pending-text">您的学生身份申请正在审核中，请耐心等待。</text>
        <image v-if="statusInfo.application.student_id_image" :src="statusInfo.application.student_id_image" class="preview-img" mode="aspectFill" @click="previewImage(statusInfo.application.student_id_image)" />
      </view>
    </view>

    <!-- 未认证或申请被驳回状态 -->
    <view v-else class="status-content">
      <view v-if="statusInfo.application && statusInfo.application.status === 2" class="reject-box">
        <text class="reject-title">申请被放回</text>
        <text class="reject-reason">原因：{{ statusInfo.application.audit_remark || '不符合要求' }}</text>
      </view>
      
      <view class="upload-section" v-if="!showUpload">
        <button class="apply-btn" @click="showUpload = true">立即申请学生身份</button>
      </view>

      <view class="upload-form" v-else>
        <view class="upload-placeholder" @click="chooseImage">
          <image v-if="tempImagePath" :src="tempImagePath" class="upload-img" mode="aspectFill" />
          <view v-else class="placeholder-box">
            <text class="icon-plus">+</text>
            <text class="upload-text">点击上传学生证照片</text>
          </view>
        </view>
        <view class="form-actions">
          <button class="cancel-btn" @click="showUpload = false">取消</button>
          <button class="submit-btn" :loading="submitting" @click="submitApplication">提交审核</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'StudentApplyCard',
  data() {
    return {
      statusInfo: {
        application: null,
        expiryDate: null,
        isStudent: false,
        isExpired: false
      },
      showUpload: false,
      tempImagePath: '',
      submitting: false
    }
  },
  mounted() {
    this.loadStudentStatus()
  },
  methods: {
    async loadStudentStatus() {
      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getStudentStatus()
        if (res.code === 0) {
          this.statusInfo = res.data
        }
      } catch (e) {
        console.error('[StudentApplyCard] 加载状态失败:', e)
      }
    },
    async chooseImage() {
      uni.chooseImage({
        count: 1,
        success: (res) => {
          this.tempImagePath = res.tempFilePaths[0]
        }
      })
    },
    async submitApplication() {
      if (!this.tempImagePath) {
        uni.showToast({ title: '请先上传照片', icon: 'none' })
        return
      }

      this.submitting = true
      uni.showLoading({ title: '提交中...' })

      try {
        // 1. 上传图片
        const uploadRes = await uniCloud.uploadFile({
          filePath: this.tempImagePath,
          cloudPath: `student-ids/${Date.now()}.jpg`
        })

        // 2. 提交申请
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.applyStudentStatus({
          studentIdImage: uploadRes.fileID
        })

        if (res.code === 0) {
          uni.showToast({ title: '申请已提交', icon: 'success' })
          this.showUpload = false
          this.loadStudentStatus()
        } else {
          uni.showToast({ title: res.message || '提交失败', icon: 'none' })
        }
      } catch (e) {
        console.error('[StudentApplyCard] 提交申请失败:', e)
        uni.showToast({ title: '系统错误', icon: 'none' })
      } finally {
        this.submitting = false
        uni.hideLoading()
      }
    },
    formatTime(timestamp) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    },
    previewImage(url) {
      uni.previewImage({
        urls: [url]
      })
    },
    handleApply() {
        this.showUpload = true
    }
  }
}
</script>

<style scoped>
.student-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 32rpx;
  padding: 32rpx;
  margin-top: 40rpx;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #fff;
  display: block;
}

.card-subtitle {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 4rpx;
}

.status-badge {
  font-size: 20rpx;
  padding: 6rpx 16rpx;
  border-radius: 30rpx;
  font-weight: 700;
}

.status-badge.approved {
  background: rgba(204, 255, 0, 0.1);
  color: #F9C830;
  border: 1px solid rgba(204, 255, 0, 0.3);
}

.status-badge.pending {
  background: rgba(255, 165, 0, 0.1);
  color: #FFA500;
  border: 1px solid rgba(255, 165, 0, 0.3);
}

.status-badge.none {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.4);
}

.status-content {
  margin-top: 20rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.info-label {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.6);
}

.info-value {
  font-size: 26rpx;
  color: #fff;
  font-weight: 600;
}

.info-value.expired {
  color: #FF4D4F;
}

.expiry-tag {
  font-size: 22rpx;
  margin-left: 8rpx;
}

.apply-btn {
  background: #F9C830;
  color: #000;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 700;
  border: none;
  margin-top: 10rpx;
}

.apply-btn.renew {
    background: rgba(204, 255, 0, 0.2);
    color: #F9C830;
    border: 1px solid rgba(204, 255, 0, 0.3);
}

.pending-box {
  background: rgba(255, 255, 255, 0.03);
  padding: 24rpx;
  border-radius: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.pending-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
}

.preview-img {
  width: 100%;
  height: 300rpx;
  border-radius: 12rpx;
  background: #000;
}

.reject-box {
  background: rgba(255, 77, 79, 0.05);
  padding: 24rpx;
  border-radius: 20rpx;
  margin-bottom: 30rpx;
  border: 1px solid rgba(255, 77, 79, 0.1);
}

.reject-title {
  font-size: 26rpx;
  color: #FF4D4F;
  font-weight: 700;
  display: block;
  margin-bottom: 8rpx;
}

.reject-reason {
  font-size: 22rpx;
  color: rgba(255, 77, 79, 0.8);
}

.upload-placeholder {
  width: 100%;
  height: 400rpx;
  background: rgba(255, 255, 255, 0.03);
  border: 2px dashed rgba(255, 255, 255, 0.1);
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 30rpx;
}

.placeholder-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.icon-plus {
  font-size: 60rpx;
  color: rgba(255, 255, 255, 0.2);
}

.upload-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.3);
}

.upload-img {
  width: 100%;
  height: 100%;
}

.form-actions {
  display: flex;
  gap: 20rpx;
}

.cancel-btn {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.6);
  border-radius: 40rpx;
  font-size: 28rpx;
}

.submit-btn {
  flex: 2;
  background: #F9C830;
  color: #000;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 700;
}
</style>
