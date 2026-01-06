<template>
  <view class="page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="header-title">嘉宾分享申请</text>
    </view>

    <scroll-view scroll-y class="scroll-content">
      <view class="container">
        <!-- Intro -->
        <view class="intro-box">
             <view class="intro-icon">🎙️</view>
             <view class="intro-text">
                 <text class="intro-title">成为分享嘉宾</text>
                 <text class="intro-desc">分享您的行业洞察、创新经验或技术实践。创坛为您提供舞台，连接更多志同道合的伙伴。</text>
             </view>
        </view>

        <!-- Loading -->
        <view v-if="loading" class="status-card loading"><text>加载中...</text></view>

        <!-- Status View -->
        <block v-else>
            <view v-if="statusInfo.application && statusInfo.application.status !== 2" class="status-container">
                <!-- Pending -->
                <view v-if="statusInfo.application.status === 0" class="status-card pending">
                    <view class="status-icon">⏳</view>
                    <view class="status-title">审核中</view>
                    <view class="status-desc">您的分享申请正在评估中，我们将尽快与您联系。</view>
                    <view class="status-time">提交时间：{{ formatTime(statusInfo.application.created_at) }}</view>
                </view>
                <!-- Approved -->
                <view v-if="statusInfo.application.status === 1" class="status-card approved">
                    <view class="status-icon">🎉</view>
                    <view class="status-title">审核通过</view>
                    <view class="status-desc">恭喜！您的分享申请已通过。请留意工作人员的联系。</view>
                </view>
            </view>

            <!-- Form View (New or Rejected) -->
            <view v-else class="form-container">
                <view v-if="statusInfo.application && statusInfo.application.status === 2" class="reject-alert">
                    <text class="reject-title">申请未通过</text>
                    <text class="reject-reason">原因：{{ statusInfo.application.audit_remark || '暂不符合要求' }}</text>
                </view>

                <view class="form-group">
                    <view class="form-label">您的姓名 <text class="required">*</text></view>
                    <input class="form-input" v-model="formData.name" placeholder="请输入真实姓名" />
                </view>
                
                <view class="form-group">
                    <view class="form-label">联系方式 <text class="required">*</text></view>
                    <input class="form-input" v-model="formData.contact" placeholder="手机号或微信号" />
                    <view class="input-tip">将优先通过微信联系您</view>
                </view>

                <view class="form-group">
                    <view class="form-label">分享主题 <text class="required">*</text></view>
                    <input class="form-input" v-model="formData.topic" placeholder="一句话概括分享主题" />
                </view>

                <view class="form-group">
                    <view class="form-label">内容简介/大纲 <text class="required">*</text></view>
                    <textarea 
                        class="form-textarea" 
                        v-model="formData.description" 
                        placeholder="请简要介绍分享内容的核心观点、受众群体及预期时长..."
                        maxlength="500"
                    />
                    <view class="char-count">{{ formData.description.length }}/500</view>
                </view>

                <view class="form-group">
                    <view class="form-label">辅助材料 (可选)</view>
                    <view class="image-list">
                        <view class="image-item" v-for="(img, index) in formData.images" :key="index">
                            <image :src="img" mode="aspectFill" @click="previewImage(index)"></image>
                            <view class="delete-btn" @click.stop="removeImage(index)">×</view>
                        </view>
                        <view class="upload-btn" v-if="formData.images.length < 6" @click="chooseImage">
                            <text class="plus">+</text>
                        </view>
                    </view>
                </view>
                
                <button class="submit-btn" :disabled="!isFormValid || submitting" :loading="submitting" @click="handleSubmit">
                    提交申请
                </button>
            </view>
        </block>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: true,
      submitting: false,
      statusInfo: {
        application: null
      },
      formData: {
        name: '',
        contact: '',
        topic: '',
        description: '',
        images: []
      }
    }
  },
  computed: {
    isFormValid() {
       return this.formData.name && this.formData.contact && this.formData.topic && this.formData.description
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
            const coCreation = uniCloud.importObject('co-creation')
            const userCenter = uniCloud.importObject('user-center')

            const [statusRes, profileRes] = await Promise.all([
                 coCreation.getGuestShareStatus(),
                 userCenter.getMyProfile()
            ])

            if (statusRes.code === 0) {
                this.statusInfo = statusRes.data
                
                // Pre-fill if rejected
                if (this.statusInfo.application && this.statusInfo.application.status === 2) {
                    const app = this.statusInfo.application
                    this.formData = {
                        name: app.contact_name,
                        contact: app.contact_info,
                        topic: app.topic,
                        description: app.description,
                        images: app.images || []
                    }
                }
            }

            // Auto-fill Contact & Name
            if (profileRes.code === 0) {
                const user = profileRes.data
                if (!this.formData.name && user.nickname) {
                    this.formData.name = user.nickname
                }
                
                if (!this.formData.contact && user.social_links) {
                    const wechat = user.social_links.find(l => l.type === 'wechat')
                    if (wechat) {
                        this.formData.contact = wechat.value
                    } else if (user.mobile) {
                         this.formData.contact = user.mobile
                    }
                }
            }
        } catch(e) {
            console.error(e)
        } finally {
            this.loading = false
        }
    },
    formatTime(ts) {
        return new Date(ts).toLocaleDateString()
    },
    chooseImage() {
        uni.chooseImage({
            count: 6 - this.formData.images.length,
            success: async (res) => {
                uni.showLoading({ title: '上传中' })
                try {
                    const uploads = res.tempFilePaths.map(path => uniCloud.uploadFile({
                        filePath: path,
                        cloudPath: `guest-share/${Date.now()}-${Math.random().toString(36).substr(2)}.jpg`
                    }))
                    const results = await Promise.all(uploads)
                    this.formData.images.push(...results.map(r => r.fileID))
                } catch(e) {
                    uni.showToast({ title: '上传失败', icon: 'none' })
                } finally {
                    uni.hideLoading()
                }
            }
        })
    },
    removeImage(index) {
        this.formData.images.splice(index, 1)
    },
    previewImage(index) {
        uni.previewImage({ urls: this.formData.images, current: index })
    },
    async handleSubmit() {
        if (!this.isFormValid) return
        this.submitting = true
        uni.showLoading({ title: '提交中' })
        try {
            const coCreation = uniCloud.importObject('co-creation')
            const res = await coCreation.submitGuestShareApp({
                contact_name: this.formData.name,
                contact_info: this.formData.contact,
                topic: this.formData.topic,
                description: this.formData.description,
                images: this.formData.images
            })
            if (res.code === 0) {
                uni.showToast({ title: '提交成功', icon: 'success' })
                this.loadData()
            } else {
                 uni.showToast({ title: res.message || '提交失败', icon: 'none' })
            }
        } catch(e) {
             uni.showToast({ title: '提交异常', icon: 'none' })
        } finally {
            this.submitting = false
            uni.hideLoading()
        }
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: #050505; display: flex; flex-direction: column; }
.header {
  padding: calc(var(--status-bar-height) + 20rpx) 30rpx 30rpx;
  display: flex;
  align-items: center;
  background: rgba(5, 5, 5, 0.9);
  z-index: 100;
}
.back-btn {
  width: 60rpx; height: 60rpx; display: flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.1); border-radius: 50%; margin-right: 30rpx;
}
.back-icon { font-size: 32rpx; color: #fff; }
.header-title { font-size: 32rpx; font-weight: 700; color: #fff; }

.scroll-content { flex: 1; height: 0; }
.container { padding: 40rpx; padding-bottom: 100rpx; }

.intro-box {
    background: linear-gradient(135deg, rgba(108, 93, 211, 0.2) 0%, rgba(108, 93, 211, 0.05) 100%);
    border: 1px solid rgba(108, 93, 211, 0.3);
    border-radius: 24rpx;
    padding: 30rpx;
    display: flex;
    align-items: flex-start;
    margin-bottom: 40rpx;
}
.intro-icon { font-size: 60rpx; margin-right: 24rpx; }
.intro-title { font-size: 32rpx; font-weight: 700; color: #fff; display: block; margin-bottom: 8rpx; }
.intro-desc { font-size: 26rpx; color: rgba(255, 255, 255, 0.7); line-height: 1.5; }

.status-card {
    padding: 60rpx;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 32rpx;
    text-align: center;
    border: 1px solid rgba(255, 255, 255, 0.1);
}
.status-icon { font-size: 80rpx; margin-bottom: 24rpx; }
.status-title { font-size: 36rpx; font-weight: 700; color: #fff; margin-bottom: 16rpx; }
.status-desc { font-size: 28rpx; color: rgba(255, 255, 255, 0.6); margin-bottom: 16rpx; }
.status-time { font-size: 24rpx; color: rgba(255, 255, 255, 0.4); }

.reject-alert {
    background: rgba(255, 77, 79, 0.1);
    border: 1px solid rgba(255, 77, 79, 0.3);
    padding: 24rpx;
    border-radius: 16rpx;
    margin-bottom: 40rpx;
}
.reject-title { color: #FF4D4F; font-weight: 700; font-size: 28rpx; display: block; margin-bottom: 8rpx; }
.reject-reason { color: rgba(255, 77, 79, 0.9); font-size: 26rpx; }

/* Form */
.form-group { margin-bottom: 40rpx; }
.form-label { font-size: 28rpx; color: #fff; margin-bottom: 20rpx; display: block; font-weight: 600; }
.required { color: #FF4D4F; margin-left: 8rpx; }
.form-input {
    height: 100rpx;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16rpx;
    padding: 0 24rpx;
    color: #fff;
    font-size: 30rpx;
}
.input-tip { font-size: 22rpx; color: rgba(255, 255, 255, 0.3); margin-top: 12rpx; }

.form-textarea {
    width: 100%;
    height: 240rpx;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16rpx;
    padding: 24rpx;
    color: #fff;
    font-size: 30rpx;
    box-sizing: border-box;
}
.char-count { text-align: right; font-size: 22rpx; color: rgba(255, 255, 255, 0.3); margin-top: 8rpx; }

.image-list { display: flex; flex-wrap: wrap; gap: 20rpx; }
.image-item, .upload-btn { width: 160rpx; height: 160rpx; border-radius: 16rpx; position: relative; overflow: hidden; }
.image-item image { width: 100%; height: 100%; }
.delete-btn { position: absolute; top: 0; right: 0; background: rgba(0,0,0,0.6); color: #fff; width: 40rpx; height: 40rpx; text-align: center; line-height: 40rpx; }
.upload-btn { background: rgba(255, 255, 255, 0.05); border: 1px dashed rgba(255, 255, 255, 0.2); display: flex; align-items: center; justify-content: center; }
.plus { font-size: 60rpx; color: rgba(255, 255, 255, 0.2); }

.submit-btn {
    margin-top: 60rpx;
    height: 100rpx;
    background: linear-gradient(135deg, #6C5DD3 0%, #4D3FB0 100%);
    border-radius: 50rpx;
    color: #fff;
    font-size: 32rpx;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
}
.submit-btn[disabled] { opacity: 0.5; }
</style>
