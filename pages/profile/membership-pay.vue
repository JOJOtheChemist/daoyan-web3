<template>
  <view class="container">
    <!-- Custom Navigation Bar -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <text class="back-icon" @click="goBack">←</text>
        <text class="nav-title">创坛会员</text>
      </view>
    </view>

    <scroll-view scroll-y class="scroll-content" :style="{ paddingTop: (statusBarHeight + 44) + 'px' }">
      <!-- Header Section -->
      <view class="header-card">
        <view class="card-bg"></view>
        <!-- [NEW] Referrer Info -->
        <view v-if="referrerInfo" class="referrer-banner">
          <text class="rb-text">来自 {{ referrerInfo.nickname || '神秘好友' }}{{ referrerInfo.is_city_partner ? '(共建者)' : '' }} 的邀请</text>
        </view>
        <view class="card-content">
          <view class="user-info">
            <image :src="userInfo.avatar || defaultAvatar" class="avatar" />
            <view class="info-text">
              <text class="name">{{ userInfo.nickname || '创坛用户' }}</text>
              <text class="status-tip">{{ isMember ? '尊享会员权益中' : '加入会员 开启特权' }}</text>
            </view>
          </view>
          <view class="vip-logo">VIP</view>
        </view>
      </view>

      <!-- Benefits Section -->
      <view class="section-title">
        <text class="title-text">会员专属权益</text>
        <view class="title-line"></view>
      </view>

      <view class="benefits-grid">
        <view class="benefit-item" v-for="(item, index) in benefits" :key="index">
          <view class="benefit-icon-placeholder"></view>
          <text class="benefit-name">{{ item.name }}</text>
          <text class="benefit-desc">{{ item.desc }}</text>
        </view>
      </view>

      <!-- Pricing Section -->
      <view class="price-section">
        <view class="price-card" :class="{ active: selectedPrice === 0 }">
          <view class="card-tag">限时特惠</view>
          <text class="duration">年度会员</text>
          <view class="price">
            <text class="currency">¥</text>
            <text class="amount">399</text>
          </view>
          <text class="original-price">原价 ¥999</text>
        </view>
      </view>

      <view class="spacer"></view>
    </scroll-view>

    <!-- Footer Action -->
    <view class="footer" :style="{ paddingBottom: safeAreaInsetsBottom + 'px' }">
      <view class="agreement">
        <checkbox :checked="agreed" @click="agreed = !agreed" color="#F9C830" style="transform:scale(0.8)" />
        <text class="agreement-text" @click="agreed = !agreed">我已阅读并同意《会员服务协议》</text>
      </view>
      <button class="pay-btn" :loading="loading" @click="handlePay">
        {{ isMember ? '续费会员' : '立即开通会员' }}
      </button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 20,
      safeAreaInsetsBottom: 0,
      userInfo: {},
      defaultAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
      isMember: false,
      selectedPrice: 0,
      agreed: true,
      loading: false,
      referrerId: '', // [NEW] 邀请人ID
      referrerInfo: null, // [NEW] 邀请人信息
      redirect: '', // [NEW] 支付成功后的跳转地址
      benefits: [
        { name: '活动优先权', desc: '热门活动 优先报名' },
        { name: '大咖链接', desc: '近距离 接触顶级嘉宾' },
        { name: '资源对接', desc: 'Web3资源 深度对接' },
        { name: '专属礼包', desc: '线下沙龙 专属周边' },
        { name: '专属标识', desc: '全平台 独特身份标识' },
        { name: '快速通道', desc: '活动签到 快速入场' }
      ]
    }
  },
  onLoad(options) {
    const sysInfo = uni.getSystemInfoSync()
    this.statusBarHeight = sysInfo.statusBarHeight
    this.safeAreaInsetsBottom = sysInfo.safeAreaInsets.bottom || 20
    
    // [NEW] Receive Referrer ID and Redirect Path
    if (options.referrer || options.referrerId) {
      this.referrerId = options.referrer || options.referrerId
      this.fetchReferrerInfo()
    }
    if (options.redirect) {
      this.redirect = decodeURIComponent(options.redirect)
    }

    this.checkLogin()
    this.loadMembership()
  },
  methods: {
    checkLogin() {
      const userInfo = uni.getStorageSync('userInfo')
      if (userInfo) {
        this.userInfo = userInfo
      }
    },
    async loadMembership() {
      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getMembershipStatus()
        if (res.code === 0) {
          this.isMember = res.data.is_member
        }
      } catch (e) {
        console.error('Load membership error:', e)
      }
    },
    async fetchReferrerInfo() {
      if (!this.referrerId) return
      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getPublicUserInfo({ userId: this.referrerId })
        if (res.code === 0) {
          this.referrerInfo = res.data
        }
      } catch (e) {
        console.error('Fetch referrer info error:', e)
      }
    },
    goBack() {
      uni.navigateBack()
    },
    async handlePay() {
      if (!this.agreed) {
        uni.showToast({ title: '请先阅读并同意协议', icon: 'none' })
        return
      }
      
      this.loading = true
      try {
        const userCenter = uniCloud.importObject('user-center')
        // 1. 创建订单
        const orderRes = await userCenter.createMembershipOrder({ 
          amount: 399,
          referrerId: this.referrerId // [NEW] 传递邀请人ID
        })
        
        if (orderRes.code !== 0) {
          throw new Error(orderRes.message)
        }
        
        const { orderId, orderNo } = orderRes.data
        const paymentData = orderRes.data.orderInfo || orderRes.data
        
        console.log('[MembershipPay] orderRes:', orderRes)
        console.log('[MembershipPay] paymentData:', paymentData)
        
        // 2. 发起真实支付
        if (!paymentData || (typeof paymentData !== 'object') || (!paymentData.nonceStr && !paymentData.orderInfo)) {
            console.error('[MembershipPay] Invalid paymentData:', paymentData)
            throw new Error('支付参数格式不正确')
        }
        
        // 如果 paymentData 内部还有一层 orderInfo (部分版本的返回值)
        const finalPayParams = paymentData.orderInfo || paymentData

        uni.requestPayment({
            provider: 'wxpay',
            ...finalPayParams,
            success: async (payRes) => {
                console.log('支付成功:', payRes)
                // 3. 确认支付结果 (虽然有回调，但前端确认可以立即更新 UI)
                const confirmRes = await userCenter.confirmMembershipPayment({
                    orderId: orderId,
                    transactionId: payRes.transaction_id || 'WXPAY_' + Date.now()
                })
                
                if (confirmRes.code === 0) {
                    uni.showToast({ title: '开通成功！', icon: 'success' })
                    this.isMember = true
                    setTimeout(() => {
                        if (this.redirect) {
                            uni.redirectTo({
                                url: this.redirect
                            })
                        } else {
                            uni.navigateBack()
                        }
                    }, 1500)
                } else {
                    uni.showModal({
                        title: '支付确认中',
                        content: '系统正在处理您的会员申请，请稍后刷新。',
                        showCancel: false
                    })
                }
            },
            fail: (err) => {
                console.error('支付失败:', err)
                if (err.errMsg.indexOf('cancel') === -1) {
                    uni.showToast({ title: '支付失败', icon: 'none' })
                }
            }
        })
      } catch (e) {
        console.error('Pay error:', e)
        uni.showToast({ title: e.message || '支付异常', icon: 'none' })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #050505;
  color: #FFFFFF;
}

.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: rgba(5, 5, 5, 0.8);
  backdrop-filter: blur(10px);
}

.nav-content {
  height: 44px;
  display: flex;
  align-items: center;
  padding: 0 40rpx;
  gap: 30rpx;
}

.back-icon {
  font-size: 40rpx;
  color: #FFFFFF;
}

.nav-title {
  font-size: 32rpx;
  font-weight: 700;
}

.scroll-content {
  height: 100vh;
  box-sizing: border-box;
}

.header-card {
  margin: 30rpx 40rpx;
  height: 240rpx;
  position: relative;
  overflow: hidden;
  border-radius: 40rpx;
  background: linear-gradient(135deg, #1A1A1A 0%, #333333 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.card-bg {
  position: absolute;
  top: -50%;
  right: -20%;
  width: 300rpx;
  height: 300rpx;
  background: radial-gradient(circle, rgba(var(--brand-color-rgb), 0.2) 0%, transparent 70%);
  filter: blur(40px);
}

/* [NEW] Referrer Banner Styles */
.referrer-banner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 12rpx 40rpx;
  background: rgba(var(--brand-color-rgb), 0.1);
  border-bottom: 1px solid rgba(var(--brand-color-rgb), 0.1);
}

.rb-text {
  font-size: 20rpx;
  color: var(--brand-color);
  font-weight: 500;
}

.card-content {
  position: relative;
  z-index: 1;
  padding: 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  border: 4rpx solid var(--brand-color);
}

.info-text {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.name {
  font-size: 36rpx;
  font-weight: 800;
}

.status-tip {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.6);
}

.vip-logo {
  font-size: 60rpx;
  font-weight: 900;
  color: var(--brand-color);
  font-style: italic;
  opacity: 0.8;
}

.section-title {
  margin: 60rpx 40rpx 30rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.title-text {
  font-size: 34rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
}

.title-line {
  width: 60rpx;
  height: 6rpx;
  background: var(--brand-color);
  border-radius: 10rpx;
}

.benefits-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 0 40rpx;
  gap: 30rpx;
}

.benefit-item {
  background: #121212;
  border-radius: 30rpx;
  padding: 30rpx;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.benefit-icon {
  font-size: 44rpx;
  margin-bottom: 16rpx;
}

.benefit-name {
  font-size: 28rpx;
  font-weight: 700;
  display: block;
  margin-bottom: 8rpx;
}

.benefit-desc {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.4);
}

.price-section {
  padding: 60rpx 40rpx;
}

.price-card {
  background: #1A1A1A;
  border-radius: 40rpx;
  padding: 50rpx;
  border: 2px solid rgba(255, 255, 255, 0.1);
  position: relative;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.price-card.active {
  border-color: var(--brand-color);
  background: rgba(var(--brand-color-rgb), 0.05);
}

.card-tag {
  position: absolute;
  top: 0;
  right: 0;
  background: var(--brand-color);
  color: #000;
  font-size: 20rpx;
  font-weight: 800;
  padding: 10rpx 30rpx;
  border-radius: 0 40rpx 0 40rpx;
}

.duration {
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 30rpx;
}

.price {
  display: flex;
  align-items: baseline;
  color: var(--brand-color);
  margin-bottom: 10rpx;
}

.currency {
  font-size: 40rpx;
  font-weight: 700;
  margin-right: 4rpx;
}

.amount {
  font-size: 90rpx;
  font-weight: 900;
}

.original-price {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.3);
  text-decoration: line-through;
}

.spacer {
  height: 300rpx;
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(5, 5, 5, 0.95);
  backdrop-filter: blur(20px);
  padding: 40rpx;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.agreement {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 30rpx;
  justify-content: center;
}

.agreement-text {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.6);
}

.pay-btn {
  background: var(--brand-color);
  color: #000;
  height: 100rpx;
  line-height: 100rpx;
  border-radius: 50rpx;
  font-size: 34rpx;
  font-weight: 800;
  border: none;
}

.pay-btn::after {
  border: none;
}
</style>
