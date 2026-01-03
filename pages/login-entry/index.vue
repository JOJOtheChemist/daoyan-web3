<template>
  <view class="login-page">
    <view class="content-wrapper">
      <view class="header-area">
        <text class="app-name">中关村创坛</text>
        <view class="brand-slogan-box">
          <text class="brand-slogan">探索科技与创新的未来 ✨</text>
        </view>
      </view>

      <view class="card">
        <view v-if="isLoggedIn" class="user-block">
          <image v-if="userAvatar" :src="userAvatar" class="avatar" mode="aspectFill"></image>
          <view class="user-text">
            <text class="welcome">Hi, 欢迎回来</text>
            <text class="nickname">{{ userNickname || '创客' }}</text>
          </view>
          <button class="enter-btn" hover-class="btn-hover" @click="goHome">进入星球</button>
        </view>

        <view v-else class="action-block">
          <button
            class="wx-btn"
            hover-class="btn-hover"
            :loading="loginLoading"
            @click="wechatLogin"
          >
            {{ loginLoading ? '登录中...' : '微信一键登录' }}
          </button>

          <button class="guest-btn" hover-class="btn-hover" @click="goHome">
            游客试用
          </button>
          
          <view class="agreement-box">
            <view class="checkbox-area" @click="togglePrivacy">
              <view class="checkbox" :class="{ checked: isPrivacyChecked }">
                <text v-if="isPrivacyChecked" class="check-icon">✓</text>
              </view>
            </view>
            <view class="agreement-text">
              <text class="text-gray">登录即代表同意</text>
              <text class="link" @click.stop="openUserAgreement">《用户协议》</text>
              <text class="text-gray">与</text>
              <text class="link" @click.stop="openPrivacyPolicy">《隐私政策》</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      isLoggedIn: false,
      loginLoading: false,
      userId: '',
      userNickname: '',
      userAvatar: '',
      isPrivacyChecked: false
    }
  },
  onLoad() {
    // 检查本地是否已有登录态
    const token = uni.getStorageSync('uni_id_token')
    const userId = uni.getStorageSync('userId')
    const userInfo = uni.getStorageSync('userInfo') || {}

    if (token && userId) {
      this.isLoggedIn = true
      this.userId = userId
      this.userNickname = userInfo.nickname || ''
      this.userAvatar = userInfo.avatar || ''
    }
  },
  methods: {
    goHome() {
      // 如果是从其它页面拦截过来的，尝试返回
      const pages = getCurrentPages()
      if (pages.length > 1) {
        uni.navigateBack()
        return
      }
      // 否则去首页
      uni.switchTab({
        url: '/pages/night-party/index'
      })
    },

    wechatLogin() {
      if (!this.isPrivacyChecked) {
        uni.showToast({
          title: '请先阅读并同意协议',
          icon: 'none'
        })
        return
      }

      if (this.loginLoading) return
      this.loginLoading = true

      uni.login({
        provider: 'weixin',
        success: async (loginRes) => {
          const code = loginRes.code
          if (!code) {
            uni.showToast({ title: '未获取到登录凭证', icon: 'none' })
            this.loginLoading = false
            return
          }

          try {
            const userCenter = uniCloud.importObject('user-center')
            const result = await userCenter.loginByWeixin({ code })

            if (result.code === 0 && result.data) {
              const { uid, token, userInfo } = result.data

              this.isLoggedIn = true
              this.userId = uid
              this.userNickname = userInfo.nickname
              this.userAvatar = userInfo.avatar

              // 持久化登录态
              uni.setStorageSync('userId', uid)
              uni.setStorageSync('uni_id_token', token)
              uni.setStorageSync('userInfo', userInfo)
              
              uni.showToast({
                title: '登录成功',
                icon: 'success'
              })

              setTimeout(() => {
                this.goHome()
              }, 1000)
            } else {
              uni.showToast({
                title: result.message || '登录失败',
                icon: 'none'
              })
            }
          } catch (e) {
            console.error('[login] 登录异常:', e)
            uni.showToast({
              title: '登录异常',
              icon: 'none'
            })
          } finally {
            this.loginLoading = false
          }
        },
        fail: (err) => {
          console.error('uni.login 失败:', err)
          uni.showToast({ title: '获取凭证失败', icon: 'none' })
          this.loginLoading = false
        }
      })
    },
    
    togglePrivacy() {
      this.isPrivacyChecked = !this.isPrivacyChecked
    },
    
    openUserAgreement() {
      // 占位，之后可以添加协议页
      uni.showModal({
        title: '用户协议',
        content: '此处为用户协议内容...',
        showCancel: false
      })
    },
    
    openPrivacyPolicy() {
      // 占位
      uni.showModal({
        title: '隐私政策',
        content: '此处为隐私政策内容...',
        showCancel: false
      })
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background-color: #050505;
  color: #ffffff;
  padding: 0 60rpx;
}

.header-area {
  margin-bottom: 80rpx;
  text-align: center;
}

.app-name {
  font-size: 64rpx;
  font-weight: 800;
  color: #ffffff;
  margin-bottom: 20rpx;
  letter-spacing: 4rpx;
  text-shadow: 0 0 20rpx rgba(108, 93, 211, 0.5);
}

.brand-slogan {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.6);
}

.card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 40rpx;
  padding: 80rpx 40rpx;
  backdrop-filter: blur(20px);
}

.user-block {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
  margin-bottom: 30rpx;
  border: 4rpx solid #6C5DD3;
}

.user-text {
  text-align: center;
  margin-bottom: 60rpx;
}

.welcome {
  display: block;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 10rpx;
}

.nickname {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
}

.enter-btn {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
  border-radius: 50rpx;
  background: #6C5DD3;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 700;
}

.action-block {
  display: flex;
  flex-direction: column;
}

.wx-btn {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
  border-radius: 50rpx;
  background: #6C5DD3;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 30rpx;
}

.guest-btn {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
  border-radius: 50rpx;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-size: 32rpx;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.agreement-box {
  margin-top: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
  border-radius: 8rpx;
  margin-right: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox.checked {
  background: #6C5DD3;
  border-color: #6C5DD3;
}

.check-icon {
  font-size: 20rpx;
  color: #fff;
}

.agreement-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
}

.link {
  color: #6C5DD3;
}

.btn-hover {
  opacity: 0.8;
  transform: scale(0.98);
}
</style>
