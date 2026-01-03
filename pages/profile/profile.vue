<template>
  <view class="page">
    <!-- Background Accents -->
    <view class="bg-accents">
      <view class="accent-dot dot-0"></view>
      <view class="accent-dot dot-1"></view>
      <view class="accent-dot dot-2"></view>
      <view class="accent-dot dot-3"></view>
    </view>
    
    <view class="container">
      <!-- 用户信息卡片区域 -->
      <view class="header-card">
        <ProfileCard :userInfo="userInfo" :qrCode="myQrCode" @qr-click="handleQrClick" />
        <ContactList :contacts="contacts" @contact-click="handleContactClick" />
        <StatsRow :stats="stats" @stat-click="handleStatClick" />
        <WalletCard :vipInfo="vipInfo" :wallet="wallet" @exchange-click="handleExchange" @withdraw-click="handleWithdraw" @test-pay="handleTestPay" />
      </view>

      <!-- 吸顶切换栏 -->
      <StickyTabs :tabs="tabs" @tab-change="handleTabChange" />

      <!-- 动态面板 -->
      <view v-if="currentTab === 0" class="panel">
        <view class="section-title">
          <text>即将参加</text>
          <text class="view-all">查看全部</text>
        </view>
        
        <view class="ticket-wrapper">
          <scroll-view class="ticket-scroll" scroll-x :show-scrollbar="false">
            <view class="ticket-container">
              <TicketCard 
                v-for="(ticket, index) in upcomingTickets" 
                :key="index" 
                :ticket="ticket" 
                @qr-click="handleTicketQrClick"
              />
            </view>
          </scroll-view>
        </view>

        <ProgressCard :progress="progressData" />

        <view class="section-title">
          <text>已参加的活动 ({{ historyList.length }})</text>
        </view>
        
        <HistoryList 
          :historyList="historyList" 
          @review-click="handleReview" 
          @photos-click="handleViewPhotos"
        />

        <view class="section-title">
          <text>心愿单 & 收藏</text>
        </view>
        <WishList :wishList="wishList" @wish-click="handleWishClick" />

        <view style="height: 48rpx;"></view>

        <view class="section-title">
          <text>学习进度</text>
          <text class="view-all">ING</text>
        </view>
        <LearningCard :learning="learningData" @click="handleLearningClick" />
      </view>

      <!-- 待办面板 -->
      <view v-if="currentTab === 1" class="panel">
        <RequestList 
          :requestList="requestList" 
          @ignore="handleIgnoreRequest" 
          @approve="handleApproveRequest"
        />
      </view>

      <!-- 我的评价面板 -->
      <view v-if="currentTab === 2" class="panel">
        <ReviewList :reviewList="reviewList" />
      </view>
    </view>
    <NightBottomBar :activeTab="3" />
  </view>
</template>

<script>
import ProfileCard from '@/components/profile/ProfileCard.vue'
import ContactList from '@/components/profile/ContactList.vue'
import StatsRow from '@/components/profile/StatsRow.vue'
import WalletCard from '@/components/profile/WalletCard.vue'
import StickyTabs from '@/components/profile/StickyTabs.vue'
import TicketCard from '@/components/profile/TicketCard.vue'
import ProgressCard from '@/components/profile/ProgressCard.vue'
import HistoryList from '@/components/profile/HistoryList.vue'
import WishList from '@/components/profile/WishList.vue'
import LearningCard from '@/components/profile/LearningCard.vue'
import RequestList from '@/components/profile/RequestList.vue'
import ReviewList from '@/components/profile/ReviewList.vue'
import NightBottomBar from '@/components/night/night-bottom-bar.vue'
import { updatePartners } from '@/utils/db-seed.js'

export default {
  components: {
    ProfileCard,
    ContactList,
    StatsRow,
    WalletCard,
    StickyTabs,
    TicketCard,
    ProgressCard,
    HistoryList,
    WishList,
    LearningCard,
    RequestList,
    ReviewList,
    NightBottomBar
  },
  data() {
    return {
      currentTab: 0,
      userInfo: {
        avatar: '',
        level: '',
        name: '',
        badge: '',
        bio: '',
        tags: []
      },
      contacts: [
        { icon: '📧', label: 'zhang@ai.com' },
        { icon: '🌐', label: '个人站' },
        { icon: '𝕏', label: 'Twitter' },
        { icon: '📱', label: '小红书' },
        { icon: '🎵', label: '抖音' },
        { icon: '👾', label: 'GitHub' },
        { icon: '💼', label: 'LinkedIn' },
        { icon: '🔄', label: '更新Logo' }
      ],
      stats: [
        { value: '0', label: '参与活动' },
        { value: '0', label: '支持产品' },
        { value: '0', label: '关注' },
        { value: '0', label: '粉丝' }
      ],
      vipInfo: {
        type: 'PRO 会员',
        expireDate: '2024.12.31',
        renewTag: '早鸟 8 折'
      },
      wallet: {
        points: '3,420',
        earnings: '840'
      },
      myQrCode: '', // [NEW] Store QR Code URL
      tabs: [
        { label: '动态', badge: 0 },
        { label: '待办', badge: 3 },
        { label: '我的评价', badge: 0 }
      ],
      upcomingTickets: [
        {
          tag: 'WORKSHOP',
          tagBg: '#E0C3FC',
          tagColor: '#6C5DD3',
          title: 'AI 艺术创作实战营',
          time: '明日 14:00',
          location: '上海 · M50 创意园 · Lab 3',
          ticketId: '#897-A'
        },
        {
          tag: 'CONFERENCE',
          tagBg: '#FEF3C7',
          tagColor: '#B45309',
          title: 'Web3 开发者大会 2024',
          time: '本周五 10:00',
          location: '北京 · 国家会议中心 · Hall A',
          ticketId: '#756-B'
        },
        {
          tag: 'MEETUP',
          tagBg: '#D1FAE5',
          tagColor: '#059669',
          title: '创业者之夜',
          time: '下周一 19:00',
          location: '深圳 · 科技园 · 创新空间',
          ticketId: '#623-C'
        }
      ],
      progressData: {
        label: '下一张免票进度',
        current: 800,
        total: 1000,
        remaining: 1,
        code: '8X92K'
      },
      historyList: [
        {
          day: '15',
          month: 'Nov',
          tag: '社交',
          title: '未来派对 Night',
          location: '上海 · 外滩艺术中心',
          reviewed: false
        },
        {
          day: '20',
          month: 'Oct',
          tag: '线下',
          title: 'Web3 共建大会',
          location: '北京 · 国家会议中心',
          reviewed: true
        },
        {
          day: '05',
          month: 'Oct',
          tag: '技术',
          title: 'AI 开发者沙龙',
          location: '深圳 · 科技园',
          reviewed: true
        }
      ],
      wishList: [],
      learningData: {
        icon: '🎓',
        title: '未来品牌视觉实战课',
        level: '进阶',
        progress: 75
      },
      requestList: [
        {
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Investor1',
          name: '王合伙 · 红杉资本',
          role: '投资总监 · 关注 AI/Web3',
          time: '10分钟前',
          icon: '📑',
          title: '申请获取融资 BP',
          desc: '来源：DreamCanvas 产品页',
          rejectText: '忽略',
          approveText: '同意并发送'
        },
        {
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Investor2',
          name: 'Jason Ma',
          role: '腾讯投资 · 分析师',
          time: '2小时前',
          icon: '📅',
          title: '预约路演会议',
          desc: '期望时间：下周三 14:00',
          rejectText: '婉拒',
          approveText: '确认排期'
        },
        {
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Founder2',
          name: 'Lisa',
          role: 'DesignTool 创始人',
          time: '昨天',
          icon: '💬',
          title: '请求交换联系方式',
          desc: '留言：希望能聊聊 API 合作',
          rejectText: '忽略',
          approveText: '同意互换'
        }
      ],
      reviewList: [
        {
          targetIcon: 'https://api.dicebear.com/7.x/identicon/svg?seed=Mid',
          targetName: 'Midjourney V6',
          stars: '★★★★★',
          content: '这代的细节生成能力简直逆天，特别是对光影的处理。不过订阅费确实稍微有点贵了。',
          date: '2024.11.20',
          likes: '128'
        },
        {
          targetIcon: 'https://api.dicebear.com/7.x/identicon/svg?seed=Notion',
          targetName: 'Notion AI',
          stars: '★★★★☆',
          content: '写作辅助功能很实用，但是自动总结有时候会漏掉关键信息，希望改进。',
          date: '2024.10.05',
          likes: '45'
        }
      ]
    }
  },
  onShow() {
    uni.hideTabBar()
    this.loadUserInfo()
  },
  methods: {
    async loadUserInfo() {
      const token = uni.getStorageSync('uni_id_token')
      if (!token) {
        this.userInfo = { avatar: '', level: '', name: '', badge: '', bio: '', tags: [] }
        return
      }

      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getMyProfile()
        if (res.code === 0) {
          const user = res.data
          this.userInfo = {
            uid: user._id,
            guest_id: user.guest_id, // 保存关联ID
            avatar: user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user._id,
            name: user.nickname || '创客',
            level: user.guest_id ? 'PRO' : 'LV.1', // 认领后的等级显示为 PRO
            badge: user.role && user.role.includes('admin') ? 'ADMIN' : (user.guest_id ? 'EXPERT' : 'USER'),
            bio: user.bio || '探索科技与创新的未来 ✨',
            tags: user.identities && user.identities.length > 0 ? user.identities : ['创享家']
          }

          // 映射实时统计数据
          if (user.stats) {
            this.stats[0].value = user.stats.activityCount || 0
            this.stats[1].value = user.stats.productCount || 0
            
            // 映射收藏产品
            if (user.stats.favProducts) {
              this.wishList = user.stats.favProducts.map(p => ({
                id: p._id,
                icon: p.icon || '🚀',
                name: p.name,
                category: p.tags && p.tags.length > 0 ? p.tags[0] : '产品'
              }))
            }
          }

          // 更新缓存
          uni.setStorageSync('userInfo', user)
        }
      } catch (e) {
        console.error('[profile] 加载信息失败:', e)
        // 回退到本地缓存显示
        const storedInfo = uni.getStorageSync('userInfo')
        if (storedInfo) {
          this.loadUserInfoFromCache(storedInfo)
        }
      }
    },
    loadUserInfoFromCache(storedInfo) {
      this.userInfo = {
        avatar: storedInfo.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + storedInfo.uid,
        name: storedInfo.nickname || '创客',
        level: storedInfo.guest_id ? 'PRO' : 'LV.1',
        badge: storedInfo.role && storedInfo.role.includes('admin') ? 'ADMIN' : (storedInfo.guest_id ? 'EXPERT' : 'USER'),
        bio: storedInfo.bio || '探索科技与创新的未来 ✨',
        tags: (storedInfo.identities && storedInfo.identities.length > 0) ? storedInfo.identities : ['创享家']
      }
    },
    handleTabChange(index) {
      this.currentTab = index
      // 如果切换到待办，清除红点
      if (index === 1) {
        this.tabs[1].badge = 0
      }
    },
    async handleQrClick() {
      // 如果已经有二维码，则预览
      if (this.myQrCode) {
        uni.previewImage({
            urls: [this.myQrCode],
            current: this.myQrCode
        })
        return
      }

      console.log('点击了邀请按钮 (ProfileTab)')
      uni.showLoading({ title: '生成中...', mask: true })
      try {
        const userCenter = uniCloud.importObject('user-center')
        // 增加超时处理
        const res = await Promise.race([
            userCenter.getInviteQrcode(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('请求超时')), 15000))
        ])
        
        console.log('user-center 返回:', res)
        uni.hideLoading()
        
        if (res.code === 0) {
            if (res.data && res.data.qrcode_url) {
                const url = res.data.qrcode_url
                if (!url.startsWith('http')) {
                    uni.showModal({ title: '错误', content: '返回的二维码地址无效: ' + url, showCancel: false })
                    return
                }
                
                // [NEW] 保存到本地变量， ProfileCard 会自动更新显示
                this.myQrCode = url
                uni.showToast({ title: '已生成，点击可预览', icon: 'success' })
                
            } else {
                console.error('数据异常:', res)
                uni.showModal({ title: '失败', content: '未获取到二维码URL', showCancel: false })
            }
        } else {
            console.error('业务错误:', res.message)
            uni.showModal({ title: '生成失败', content: res.message || '未知错误', showCancel: false })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('QR Code Error:', e)
        uni.showModal({
            title: '请求异常',
            content: e.message || JSON.stringify(e),
            showCancel: false
        })
      }
    },
    handleContactClick({ index, label }) {
      if (index === 0) {
        uni.showToast({
          title: '请求已发送',
          icon: 'success'
        })
      } else if (label === '更新Logo') {
        uni.showLoading({ title: '更新中...' })
        updatePartners().then(res => {
          uni.hideLoading()
          if (res.success) {
            uni.showToast({ title: 'Logo更新成功', icon: 'success' })
          } else {
            uni.showToast({ title: '更新失败', icon: 'none' })
          }
        })
      } else {
        uni.showToast({
          title: `点击了 ${label}`,
          icon: 'none'
        })
      }
    },
    handleStatClick(index) {
      const labels = ['参与活动', '支持产品', '关注', '粉丝']
      uni.showToast({
        title: labels[index],
        icon: 'none'
      })
    },
    handleExchange() {
      uni.showToast({
        title: '跳转到兑换商城',
        icon: 'none'
      })
    },
    handleWithdraw() {
      uni.showToast({
        title: '跳转到提现页面',
        icon: 'none'
      })
    },
    handleTicketQrClick(ticket) {
      uni.showToast({
        title: `展示票据 ${ticket.ticketId}`,
        icon: 'none'
      })
    },
    handleReview(index) {
      uni.showToast({
        title: '跳转到评价页面',
        icon: 'none'
      })
    },
    handleViewPhotos(index) {
      uni.showToast({
        title: '查看活动相册',
        icon: 'none'
      })
    },
    handleWishClick(index) {
      const product = this.wishList[index]
      if (product && product.id) {
        uni.navigateTo({
          url: `/pages/product-detail/product-detail?id=${product.id}`
        })
      }
    },
    handleLearningClick() {
      uni.showToast({
        title: '继续学习',
        icon: 'none'
      })
    },
    handleIgnoreRequest(index) {
      uni.showModal({
        title: '确认',
        content: '确定要忽略这个请求吗？',
        success: (res) => {
          if (res.confirm) {
            this.requestList.splice(index, 1)
            this.tabs[1].badge = this.requestList.length
          }
        }
      })
    },
    handleApproveRequest(index) {
      uni.showToast({
        title: '已同意请求',
        icon: 'success'
      })
      this.requestList.splice(index, 1)
      this.tabs[1].badge = this.requestList.length
    },
    async handleTestPay() {
      console.log('Profile: handleTestPay triggered')
      uni.showToast({ title: '开始请求...', icon: 'none' })
      try {
        const orderCenter = uniCloud.importObject('order-center')
        const res = await orderCenter.createRechargeOrder({ amount: 0.1 })
        
        console.log('createRechargeOrder res:', res)
        uni.hideLoading()

        if (res.code !== 0) {
          uni.showModal({
            title: '创建订单失败',
            content: res.message || '未知错误',
            showCancel: false
          })
          return
        }

        // 发起支付
        // 注意：uni-pay 返回的数据结构通常是 { orderInfo: ... } 或者直接是参数
        // 这里假设返回的是 { data: { orderInfo: ... } }，具体看 uni-pay 文档和版本
        // 通常如果是小程序，uni-pay 返回的应该是可以直接用于 requestPayment 的参数
        const paymentData = res.data.orderInfo || res.data

        uni.requestPayment({
          provider: 'wxpay',
          ...paymentData,
          success: (payRes) => {
             console.log('支付成功:', payRes)
             uni.showToast({ title: '支付成功', icon: 'success' })
             this.loadUserInfo() // 刷新余额
          },
          fail: (err) => {
             console.error('支付失败:', err)
             if (err.errMsg.indexOf('cancel') === -1) {
                uni.showModal({
                    title: '支付失败',
                    content: '错误信息: ' + (err.errMsg || JSON.stringify(err)),
                    showCancel: false
                })
             }
          }
        })

      } catch (e) {
        uni.hideLoading()
        console.error('请求异常:', e)
        uni.showModal({
           title: '系统错误',
           content: e.message || '请求失败',
           showCancel: false
        })
      }
    }
  }
}
</script>

<style scoped>
page {
  background: #050505;
}

.page {
  min-height: 100vh;
  background: #050505;
  padding-bottom: 240rpx;
  position: relative;
  overflow: hidden;
}

.bg-accents {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.accent-dot {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}

.dot-0 {
  width: 600rpx;
  height: 600rpx;
  background: #6C5DD3; /* Purple Glow */
  top: -100rpx;
  left: -200rpx;
  opacity: 0.25;
}

.dot-1 {
  width: 500rpx;
  height: 500rpx;
  background: #CCFF00; /* Neon Lime */
  top: -50rpx;
  right: -100rpx;
  opacity: 0.2;
}

.dot-2 {
  width: 600rpx;
  height: 600rpx;
  background: #FF2E93; /* Hot Pink */
  top: 35%;
  left: -250rpx;
  opacity: 0.25;
}

.dot-3 {
  width: 450rpx;
  height: 450rpx;
  background: #00F0FF; /* Cyan */
  bottom: 5%;
  right: -100rpx;
  opacity: 0.2;
}

.container {
  width: 100%;
  max-width: 750rpx;
  margin: 0 auto;
  padding: 40rpx;
}

.header-card {
  background: #121212;
  border-radius: 48rpx;
  padding: 0;
  margin-top: 120rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.section-title {
  font-size: 28rpx;
  font-weight: 800;
  color: rgba(241, 241, 241, 0.7);
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-between;
}

.view-all {
  font-size: 24rpx;
  color: #CCFF00;
  font-weight: 600;
}

.ticket-wrapper {
  position: relative;
  margin: 0 -40rpx;
  padding: 0 40rpx;
}

.ticket-scroll {
  white-space: nowrap;
  padding: 0 40rpx 32rpx 40rpx;
  margin: 0 -40rpx 24rpx -40rpx;
  /* 使用 mask-image 实现左右渐变消失，而不受背景色影响，也不会产生黑边 */
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}

.ticket-container {
  display: inline-flex;
  gap: 20rpx;
}

.panel {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
