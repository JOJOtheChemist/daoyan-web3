<template>
  <view class="page">
    <view class="nav-bar">
      <view class="back-btn" @click="goBack">
        <text class="back-text">取消</text>
      </view>
      <text class="nav-title">编辑资料</text>
      <view class="save-btn" @click="handleSave">
        <text class="save-text">保存</text>
      </view>
    </view>

    <view class="container">
      <view class="avatar-section">
        <button class="avatar-wrapper" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image class="avatar" :src="userInfo.avatar || defaultAvatar" mode="aspectFill"></image>
          <view class="edit-icon">
            <text class="icon-camera">📷</text>
          </view>
        </button>
        <text class="avatar-tip">点击修改头像</text>
      </view>

      <view class="form-group">
        <view class="form-item">
          <text class="label">昵称</text>
          <input type="nickname" class="input" :value="userInfo.nickname" placeholder="请输入昵称" @input="onNicknameInput" @blur="onNicknameBlur" />
        </view>
        <view class="form-item">
          <text class="label">简介</text>
          <textarea class="textarea" v-model="userInfo.bio" placeholder="介绍一下你自己..." maxlength="100" />
          <text class="word-count">{{ (userInfo.bio || '').length }}/100</text>
        </view>
      </view>

      <view class="section-title">身份认证</view>
      <view class="identity-claim-btn" @click="goToGuestApply">
          <text>嘉宾身份认领 ></text>
      </view>

      <!-- 标签管理 -->
      <view class="section-title">个人标签</view>
      <view class="tags-container">
          <view class="tags-list">
              <view v-for="(tag, index) in userInfo.identities" :key="index" class="tag-item">
                  <text>{{ tag }}</text>
                  <view class="tag-close" @click="removeTag(index)">×</view>
              </view>
              <view class="tag-add" @click="showTagSelector = true" v-if="(userInfo.identities || []).length < 5">
                  <text>+</text>
              </view>
          </view>
          <text class="section-tip">最多添加 5 个标签</text>
      </view>

      <!-- 链接管理 -->
      <view class="section-title">个人链接</view>
      <text class="section-tip" style="margin-top: -10rpx; margin-bottom: 20rpx;">微信号仅互关/授权可见，其他链接公开可见</text>
      <view class="links-container">
          <view v-for="(link, index) in userInfo.social_links" :key="index" class="link-item">
              <view class="link-left">
                  <text class="link-type">{{ getLinkTypeLabel(link.type) }}</text>
                  <text class="link-value">{{ link.value }}</text>
              </view>
              <view class="link-close" @click="removeLink(index)">
                <text class="close-text">删除</text>
              </view>
          </view>
          <view class="add-link-btn" @click="showLinkModal = true">
              <text>+ 添加链接</text>
          </view>
      </view>

      
      <!-- <StudentApplyCard /> -->
    </view>

    <!-- Tag Selector Modal -->
    <view class="modal-mask" v-if="showTagSelector" @click="showTagSelector = false">
        <view class="modal-content" @click.stop>
            <view class="modal-header">
                <text class="modal-title">选择标签</text>
                <text class="modal-close" @click="showTagSelector = false">×</text>
            </view>
            <view class="tags-options">
                <view 
                    v-for="tag in availableTags" 
                    :key="tag" 
                    class="tag-option"
                    :class="{ 'tag-selected': userInfo.identities.includes(tag) }"
                    @click="addTag(tag)"
                >
                    {{ tag }}
                </view>
            </view>
        </view>
    </view>

    <!-- Link Add Modal -->
    <view class="modal-mask" v-if="showLinkModal" @click="showLinkModal = false">
        <view class="modal-content" @click.stop>
            <view class="modal-header">
                <text class="modal-title">添加链接</text>
                <text class="modal-close" @click="showLinkModal = false">×</text>
            </view>
            <view class="link-form">
                <view class="link-type-scroll">
                    <view 
                        v-for="type in availableLinkTypes" 
                        :key="type.value"
                        class="type-option"
                        :class="{ 'type-selected': newLink.type === type.value }"
                        @click="newLink.type = type.value"
                    >
                        {{ type.label }}
                    </view>
                </view>
                <input 
                    class="link-input" 
                    v-model="newLink.value" 
                    :placeholder="getLinkPlaceholder(newLink.type)"
                />
                <text v-if="newLink.type === 'wechat'" class="modal-tip">微信号仅互关/授权可见，其他链接公开可见</text>
                <button class="confirm-btn" @click="confirmAddLink">确定</button>
            </view>
        </view>
    </view>
  </view>
</template>

<script>
  // import StudentApplyCard from '@/components/profile/StudentApplyCard.vue'

  export default {
    components: {
      // StudentApplyCard
    },
    data() {
      return {
        userInfo: {
          avatar: '',
          nickname: '',
          bio: '',
          identities: [],
          social_links: []
        },
        defaultAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
        isSaving: false,
        
        // Tags Logic
        showTagSelector: false,
        availableTags: [
            '投资人', '创业者', '行业专家', '设计师', '运营者', 
            '开发者', '自媒体', '产品经理', '学生'
        ],

        // Links Logic
        showLinkModal: false,
        availableLinkTypes: [
            { label: '微信', value: 'wechat' },
            { label: '小红书', value: 'xiaohongshu' },
            { label: '抖音', value: 'douyin' },
            { label: '个人站', value: 'website' },
            { label: 'GitHub', value: 'github' },
            { label: 'Twitter', value: 'twitter' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: '即刻', value: 'jike' }
        ],
        newLink: {
            type: 'wechat',
            value: ''
        }
      }
    },
    onShow() {
      this.loadUserProfile()
    },
    methods: {
      async loadUserProfile() {
        try {
          uni.showLoading({
            title: '加载中'
          })
          
          const token = uni.getStorageSync('uni_id_token')
          // Using REST API
          uni.request({
              url: 'http://localhost:8000/api/v1/users/me',
              method: 'GET',
              header: {
                  'Authorization': `Bearer ${token}`
              },
              success: (res) => {
                  uni.hideLoading()
                  if (res.statusCode === 200) {
                      const data = res.data
                      this.userInfo = {
                        avatar: data.avatar || '',
                        nickname: data.nickname || '',
                        bio: data.bio || '',
                        identities: data.identities || [],
                        social_links: data.social_links || []
                      }
                  } else {
                      uni.showToast({ title: '加载失败', icon: 'none' })
                  }
              },
              fail: (err) => {
                  uni.hideLoading()
                  console.error('加载失败', err)
                  uni.showToast({ title: '网络错误', icon: 'none' })
              }
          })
        } catch (e) {
          uni.hideLoading()
          console.error('加载用户信息失败', e)
          uni.showToast({
            title: '加载失败',
            icon: 'none'
          })
        }
      },
      
      // Tag Methods
      addTag(tag) {
          if (!this.userInfo.identities) this.userInfo.identities = []
          if (this.userInfo.identities.includes(tag)) {
              return
          }
          if (this.userInfo.identities.length >= 5) {
              uni.showToast({ title: '最多选5个标签', icon: 'none' })
              return
          }
          this.userInfo.identities.push(tag)
          // Don't close immediately to allow multiple selection
      },
      removeTag(index) {
          this.userInfo.identities.splice(index, 1)
      },

      // Link Methods
      getLinkTypeLabel(type) {
          const found = this.availableLinkTypes.find(t => t.value === type)
          return found ? found.label : type
      },
      getLinkPlaceholder(type) {
          if (type === 'wechat') return '请输入微信号'
          return '请输入链接地址或ID'
      },
      confirmAddLink() {
          if (!this.newLink.value) {
              uni.showToast({ title: '请输入内容', icon: 'none' })
              return
          }
          
          if (!this.userInfo.social_links) this.userInfo.social_links = []
          this.userInfo.social_links.push({ ...this.newLink })
          
          this.showLinkModal = false
          this.newLink.value = '' // Reset
      },
      removeLink(index) {
          this.userInfo.social_links.splice(index, 1)
      },

      goBack() {
        const pages = getCurrentPages()
        if (pages.length > 1) {
            uni.navigateBack()
        } else {
            uni.switchTab({ url: '/pages/ecosystem/index' })
        }
      },
      onChooseAvatar(e) {
        const {
          avatarUrl
        } = e.detail
        // 需要上传到云存储
        this.uploadAvatar(avatarUrl)
      },
      async uploadAvatar(filePath) {
        try {
          uni.showLoading({
            title: '上传头像中...'
          })
          
          const token = uni.getStorageSync('uni_id_token')
          
          uni.uploadFile({
              url: 'http://localhost:8000/api/v1/users/upload/avatar',
              filePath: filePath,
              name: 'file',
              header: {
                  'Authorization': `Bearer ${token}`
              },
              success: (uploadFileRes) => {
                  uni.hideLoading()
                  if (uploadFileRes.statusCode === 200) {
                      const data = JSON.parse(uploadFileRes.data)
                      this.userInfo.avatar = data.url
                      
                      uni.showToast({
                          title: '上传成功',
                          icon: 'success'
                      })
                  } else {
                      console.error('上传失败', uploadFileRes)
                      uni.showToast({
                          title: '上传失败',
                          icon: 'none'
                      })
                  }
              },
              fail: (err) => {
                  uni.hideLoading()
                  console.error('上传网络异常', err)
                  uni.showToast({
                      title: '网络异常',
                      icon: 'none'
                  })
              }
          })
        } catch (e) {
          uni.hideLoading()
          console.error('上传头像异常', e)
          uni.showToast({
            title: '系统异常',
            icon: 'none'
          })
        }
      },
      onNicknameBlur(e) {
        this.userInfo.nickname = e.detail.value
      },
      onNicknameInput(e) {
        this.userInfo.nickname = e.detail.value
      },
      async handleSave() {
        if (this.isSaving) return
        this.isSaving = true

        try {
          uni.showLoading({
            title: '保存中...'
          })
          
          const token = uni.getStorageSync('uni_id_token')
          
          uni.request({
              url: 'http://localhost:8000/api/v1/users/me',
              method: 'PUT',
              header: {
                  'Authorization': `Bearer ${token}`
              },
              data: {
                nickname: this.userInfo.nickname,
                avatar: this.userInfo.avatar,
                bio: this.userInfo.bio,
                identities: this.userInfo.identities,
                social_links: this.userInfo.social_links
              },
              success: (res) => {
                  uni.hideLoading()
                  if (res.statusCode === 200) {
                      uni.showToast({
                        title: '保存成功',
                        icon: 'success'
                      })
                      const pages = getCurrentPages()
                      setTimeout(() => {
                        if (pages.length > 1) {
                            uni.navigateBack()
                        } else {
                            uni.switchTab({ url: '/pages/ecosystem/index' })
                        }
                      }, 1500)
                  } else {
                      uni.showToast({
                        title: '保存失败',
                        icon: 'none'
                      })
                  }
              },
              fail: (err) => {
                  uni.hideLoading()
                  console.error('保存失败', err)
                  uni.showToast({
                    title: '网络异常',
                    icon: 'none'
                  })
              },
              complete: () => {
                  this.isSaving = false
              }
          })
        } catch (e) {
          this.isSaving = false
          uni.hideLoading()
          console.error('保存失败', e)
          uni.showToast({
            title: '保存异常',
            icon: 'none'
          })
        }
      },
      goToGuestApply() {
        uni.navigateTo({
            url: '/pages/user/guest-apply'
        })
      }
    }
  }
</script>

<style scoped>
  .page {
    min-height: 100vh;
    background: #050505;
    padding-top: 320rpx;
    /* Space for custom nav */
  }

  .nav-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: auto;
    padding-top: calc(var(--status-bar-height) + 120rpx);
    padding-bottom: 30rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-left: 30rpx;
    padding-right: 30rpx;
    background: #050505;
    z-index: 100;
  }

  .nav-title {
    color: #fff;
    font-size: 32rpx;
    font-weight: 600;
  }

  .back-text,
  .save-text {
    color: #fff;
    font-size: 28rpx;
  }

  .save-text {
    color: var(--brand-color);
    font-weight: 600;
  }

  .container {
    padding: 40rpx;
  }

  .avatar-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 60rpx;
  }

  .avatar-wrapper {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    padding: 0;
    background: none;
    position: relative;
    border: 4rpx solid rgba(255, 255, 255, 0.1);
  }

  .avatar-wrapper::after {
    border: none;
  }

  .avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
  }

  .edit-icon {
    position: absolute;
    bottom: 0;
    right: 0;
    background: rgba(0, 0, 0, 0.6);
    width: 50rpx;
    height: 50rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .icon-camera {
    font-size: 24rpx;
    color: #fff;
  }

  .avatar-tip {
    margin-top: 20rpx;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.4);
  }

  .form-group {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 24rpx;
    padding: 0 30rpx;
  }

  .form-item {
    padding: 30rpx 0;
    display: flex;
    align-items: flex-start;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .form-item:last-child {
    border-bottom: none;
    flex-direction: column;
  }

  .label {
    width: 120rpx;
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.6);
    padding-top: 6rpx;
  }

  .input {
    flex: 1;
    font-size: 28rpx;
    color: #fff;
    height: 48rpx;
    line-height: 48rpx;
  }

  .textarea {
    width: 100%;
    height: 200rpx;
    font-size: 28rpx;
    color: #fff;
    margin-top: 20rpx;
    background: rgba(0, 0, 0, 0.2);
    padding: 20rpx;
    border-radius: 12rpx;
    box-sizing: border-box;
  }

  .word-count {
    align-self: flex-end;
    font-size: 22rpx;
    color: rgba(255, 255, 255, 0.3);
    margin-top: 10rpx;
  }
  
  .section-title {
      font-size: 28rpx;
      color: rgba(255, 255, 255, 0.4);
      margin-bottom: 20rpx;
      margin-top: 40rpx;
      padding-left: 10rpx;
  }
  
  /* Tags Styles */
  .tags-container {
      margin-bottom: 40rpx;
  }
  .tags-list {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
  }
  .tag-item {
      background: rgba(var(--brand-color-rgb), 0.1);
      color: var(--brand-color);
      padding: 8rpx 20rpx;
      border-radius: 30rpx;
      font-size: 24rpx;
      display: flex;
      align-items: center;
      gap: 10rpx;
      border: 1px solid rgba(var(--brand-color-rgb), 0.2);
  }
  .tag-close {
      font-size: 28rpx;
      opacity: 0.6;
      padding: 0 4rpx;
  }
  .tag-add {
      width: 60rpx;
      height: 52rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px dashed rgba(255, 255, 255, 0.3);
      border-radius: 30rpx;
      color: rgba(255, 255, 255, 0.5);
  }
  .section-tip {
      font-size: 20rpx;
      color: rgba(255, 255, 255, 0.2);
      margin-top: 12rpx;
      display: block;
  }

  /* Links Styles */
  .links-container {
      display: flex;
      flex-direction: column;
      gap: 20rpx;
  }
  .link-item {
      background: rgba(255, 255, 255, 0.05);
      padding: 24rpx;
      border-radius: 16rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
  }
  .link-left {
      display: flex;
      align-items: center;
      gap: 16rpx;
  }
  .link-type {
      background: #1E1E1E;
      color: #fff;
      font-size: 20rpx;
      padding: 4rpx 12rpx;
      border-radius: 8rpx;
  }
  .link-value {
      color: rgba(255, 255, 255, 0.8);
      font-size: 26rpx;
      max-width: 400rpx;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
  }
  .link-close {
      padding: 10rpx;
  }
  .close-text {
      color: #FF4D4F;
      font-size: 24rpx;
  }
  .add-link-btn {
      background: rgba(var(--brand-secondary-rgb), 0.1);
      border: 1px dashed rgba(var(--brand-secondary-rgb), 0.3);
      color: var(--brand-secondary);
      padding: 24rpx;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      font-weight: 500;
  }
  
  /* Modal Styles */
  .modal-mask {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      z-index: 10000;
      display: flex;
      align-items: flex-end;
      animation: fadeIn 0.2s ease;
  }
  .modal-content {
      width: 100%;
      background: #121212;
      border-radius: 32rpx 32rpx 0 0;
      padding: 40rpx;
      padding-bottom: 80rpx;
      animation: slideUp 0.3s ease;
  }
  .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40rpx;
  }
  .modal-title {
      font-size: 32rpx;
      color: #fff;
      font-weight: 600;
  }
  .modal-close {
      font-size: 40rpx;
      color: rgba(255, 255, 255, 0.4);
      padding: 10rpx;
  }
  
  /* Tag Options */
  .tags-options {
      display: flex;
      flex-wrap: wrap;
      gap: 20rpx;
  }
  .tag-option {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.6);
      padding: 12rpx 24rpx;
      border-radius: 30rpx;
      font-size: 26rpx;
      border: 1px solid transparent;
  }
  .tag-selected {
      background: rgba(var(--brand-color-rgb), 0.1);
      color: var(--brand-color);
      border-color: rgba(var(--brand-color-rgb), 0.3);
  }
  
  /* Link Form */
  .link-type-scroll {
      display: flex;
      gap: 16rpx;
      overflow-x: auto;
      margin-bottom: 30rpx;
      padding-bottom: 10rpx;
  }
  .type-option {
      flex-shrink: 0;
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.6);
      padding: 12rpx 24rpx;
      border-radius: 12rpx;
      font-size: 24rpx;
  }
  .type-selected {
      background: var(--brand-secondary);
      color: #fff;
  }
  .link-input {
      width: 100%;
      height: 80rpx;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16rpx;
      margin-bottom: 40rpx;
      padding: 0 24rpx;
      color: #fff;
      font-size: 28rpx;
  }
  .confirm-btn {
      background: var(--brand-color);
      color: #000;
      border-radius: 40rpx;
      font-size: 28rpx;
      font-weight: 600;
      margin-top: 20rpx;
  }
  
  .modal-tip {
      font-size: 22rpx;
      color: var(--brand-color);
      margin-bottom: 30rpx;
      display: block;
      text-align: center;
  }
  
  @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
  }
  @keyframes slideUp {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
  }

  .identity-claim-btn {
      background: rgba(255, 255, 255, 0.05);
      padding: 30rpx;
      border-radius: 16rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: var(--brand-color);
      font-size: 28rpx;
      margin-bottom: 40rpx;
      border: 1px solid rgba(var(--brand-color-rgb), 0.2);
  }
</style>
