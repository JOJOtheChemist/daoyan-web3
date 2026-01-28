<template>
  <view class="page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="header-title">学生身份认证</text>
    </view>

    <view class="container">
        <!-- Loading -->
        <view v-if="loading" class="status-card loading">
            <text>加载中...</text>
        </view>

        <!-- Status: Approved -->
        <view v-else-if="statusInfo.isStudent" class="status-card approved">
            <view class="status-icon">🎓</view>
            <view class="status-title">已认证学生身份</view>
            <view class="status-desc">您已成功认证，享受活动免票权益。</view>
            <view class="status-time">
                有效期至：{{ formatTime(statusInfo.expiryDate) }}
                <text v-if="statusInfo.isExpired" class="expired-tag">（已过期）</text>
            </view>
            <button v-if="statusInfo.isExpired" class="reapply-btn" @click="showForm = true">重新认证</button>
        </view>

        <!-- Status: Pending -->
        <view v-else-if="statusInfo.application && statusInfo.application.status === 0" class="status-card pending">
            <view class="status-icon">⏳</view>
            <view class="status-title">审核中</view>
            <view class="status-desc">您的申请正在审核中，请耐心等待。</view>
            <view class="status-time">提交时间：{{ formatTime(statusInfo.application.created_at) }}</view>
        </view>

        <!-- Status: Rejected or None (Form) -->
        <block v-else>
            <view v-if="statusInfo.application && statusInfo.application.status === 2 && !showForm" class="status-card rejected">
                 <view class="status-icon">❌</view>
                 <view class="status-title">认证未通过</view>
                 <view class="status-desc">{{ statusInfo.application.audit_remark || '不符合要求' }}</view>
                 <button class="reapply-btn" @click="handleReApply">修改并重新申请</button>
            </view>

            <view v-if="showForm || !statusInfo.application" class="form-section">
                <view class="form-title">申请信息</view>
                
                <view class="form-group">
                    <view class="form-label">联系方式 (微信号) <text class="required">*</text></view>
                    <input 
                        class="form-input" 
                        v-model="formData.contact" 
                        placeholder="请输入您的微信号，方便审核联络" 
                    />
                </view>

                <view class="form-group">
                    <view class="form-label">学生证照片 <text class="required">*</text></view>
                    <view class="upload-box" @click="chooseImage">
                        <image v-if="formData.imagePath" :src="formData.imagePath" class="preview-img" mode="aspectFill" />
                        <view v-else class="upload-placeholder">
                            <text class="plus">+</text>
                            <text class="upload-tip">点击上传学生证/校园卡正面</text>
                        </view>
                    </view>
                </view>

                <button class="submit-btn" :disabled="!isFormValid || submitting" :loading="submitting" @click="submitApplication">
                    提交认证
                </button>
            </view>
        </block>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: true,
      submitting: false,
      showForm: false, // Force show form
      statusInfo: {
        application: null,
        isStudent: false,
        expiryDate: null,
        isExpired: false
      },
      formData: {
        contact: '',
        imagePath: '',
        cloudPath: '' // Store cloud ID if uploaded
      }
    }
  },
  computed: {
    isFormValid() {
      return this.formData.contact && this.formData.imagePath
    }
  },
  onShow() {
    this.loadData()
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    async loadData() {
      this.loading = true
      try {
        const userCenter = uniCloud.importObject('user-center')
        
        // Parallel fetch: Status + Profile (for auto-fill)
        const [statusRes, profileRes] = await Promise.all([
             userCenter.getStudentStatus(),
             userCenter.getMyProfile()
        ])

        if (statusRes.code === 0) {
          this.statusInfo = statusRes.data
          // Determine if we should show form initially
          if (!this.statusInfo.isStudent && (!this.statusInfo.application || this.statusInfo.application.status === 2)) {
             // If rejected or no app, default logic might hide form if rejected unless clicked.
             // Let's keep rejected view separate, user clicks "Reapply"
             if (!this.statusInfo.application) {
                 this.showForm = true
             } else {
                 this.showForm = false
             }
          } else {
              this.showForm = false
          }
        }

        // Auto-fill Contact
        if (profileRes.code === 0 && profileRes.data.social_links) {
            const wechat = profileRes.data.social_links.find(l => l.type === 'wechat')
            if (wechat && !this.formData.contact) {
                this.formData.contact = wechat.value
            }
        }
      } catch (e) {
        console.error('Fetch data failed', e)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    handleReApply() {
        this.showForm = true
        // If re-applying, we might want to keep the contact but clear image?
        // Or keep everything if possible. But image path from remote might be URL, local needs temp path handling or just display URL.
        if (this.statusInfo.application) {
             // this.formData.contact is likely already filled or we can fill from logic
             // Image:
             this.formData.imagePath = this.statusInfo.application.student_id_image
             this.formData.cloudPath = this.statusInfo.application.student_id_image
        }
    },
    formatTime(ts) {
        if (!ts) return '-'
        return new Date(ts).toLocaleDateString()
    },
    chooseImage() {
        uni.chooseImage({
            count: 1,
            success: (res) => {
                this.formData.imagePath = res.tempFilePaths[0]
                this.formData.cloudPath = '' // Reset cloud path, needs upload
            }
        })
    },
    async submitApplication() {
        if (!this.formData.contact) return uni.showToast({ title: '请填写联系方式', icon: 'none' })
        if (!this.formData.imagePath) return uni.showToast({ title: '请上传证件照', icon: 'none' })

        this.submitting = true
        uni.showLoading({ title: '提交中...' })

        try {
            let fileID = this.formData.cloudPath
            
            // Upload if local temp path
            if (!fileID || !fileID.startsWith('cloud://')) {
                 const uploadRes = await uniCloud.uploadFile({
                    filePath: this.formData.imagePath,
                    cloudPath: `student-ids/${Date.now()}.jpg`
                 })
                 fileID = uploadRes.fileID
            }

            const userCenter = uniCloud.importObject('user-center')
            const res = await userCenter.applyStudentStatus({
                studentIdImage: fileID,
                contact: this.formData.contact // Backend needs to update to accept contact!
            })

            if (res.code === 0) {
                uni.showToast({ title: '提交成功', icon: 'success' })
                this.showForm = false
                this.loadData()
            } else {
                uni.showToast({ title: res.message || '提交失败', icon: 'none' })
            }
        } catch (e) {
            console.error(e)
            uni.showToast({ title: '提交失败 ' + e.message, icon: 'none' })
        } finally {
            this.submitting = false
            uni.hideLoading()
        }
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #050505;
  color: #fff;
}
.header {
  padding: calc(var(--status-bar-height) + 20rpx) 30rpx 30rpx;
  display: flex;
  align-items: center;
  background: rgba(5, 5, 5, 0.9);
  position: sticky;
  top: 0;
  z-index: 100;
}
.back-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  margin-right: 30rpx;
}
.back-icon { font-size: 32rpx; color: #fff; }
.header-title { font-size: 32rpx; font-weight: 700; color: #fff; }

.container { padding: 40rpx; }

.status-card {
    padding: 60rpx 40rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 32rpx;
    border: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.status-icon { font-size: 80rpx; margin-bottom: 24rpx; }
.status-title { font-size: 36rpx; font-weight: 700; color: #fff; margin-bottom: 16rpx; }
.status-desc { font-size: 28rpx; color: rgba(255, 255, 255, 0.6); margin-bottom: 24rpx; }
.status-time { font-size: 24rpx; color: rgba(255, 255, 255, 0.4); }

.expired-tag { color: #FF4D4F; }

.reapply-btn {
    margin-top: 40rpx;
    background: var(--brand-color);
    color: #000;
    font-size: 28rpx;
    font-weight: 700;
    border-radius: 40rpx;
    padding: 0 40rpx;
    height: 80rpx;
    line-height: 80rpx;
}

/* Form */
.form-section {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 32rpx;
    padding: 40rpx;
}

.form-title { font-size: 32rpx; font-weight: 700; margin-bottom: 40rpx; }

.form-group { margin-bottom: 40rpx; }
.form-label { font-size: 28rpx; color: rgba(255, 255, 255, 0.8); margin-bottom: 20rpx; display: block; }
.required { color: #FF4D4F; margin-left: 8rpx; }

.form-input {
    height: 100rpx;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16rpx;
    padding: 0 24rpx;
    color: #fff;
    font-size: 30rpx;
}

.upload-box {
    height: 360rpx;
    background: rgba(0, 0, 0, 0.2);
    border: 2px dashed rgba(255, 255, 255, 0.15);
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.plus { font-size: 64rpx; color: rgba(255, 255, 255, 0.3); margin-bottom: 16rpx; }
.upload-tip { font-size: 24rpx; color: rgba(255, 255, 255, 0.4); }

.preview-img { width: 100%; height: 100%; }

.submit-btn {
    width: 100%;
    height: 100rpx;
    background: linear-gradient(135deg, var(--brand-color) 0%, #F9C830 100%);
    border-radius: 50rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    font-weight: 800;
    color: #000;
    margin-top: 60rpx;
}
.submit-btn[disabled] { opacity: 0.5; }
</style>
