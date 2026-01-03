<template>
  <view class="page">
    <!-- Background Accents -->
    <view class="bg-accents">
      <view class="accent-dot dot-0"></view>
      <view class="accent-dot dot-1"></view>
      <view class="accent-dot dot-2"></view>
      <view class="accent-dot dot-3"></view>
    </view>
    
    <!-- Back Button -->
    <view class="back-btn" @click="handleBack">
      <view class="back-arrow-circle">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </view>
    </view>
    <view class="loading-overlay" v-if="loading">
      <view class="loader"></view>
      <text class="loading-text">加载个人主页...</text>
    </view>

    <view class="container" v-else>
      <!-- 用户信息卡片区域 -->
      <view class="header-card">
        <UserProfileCard 
          :userInfo="userInfo" 
          :isFollowed="isFollowed"
          :qrCode="myQrCode"
          @qr-click="handleQrClick"
          @follow-click="handleFollow"
          @chat-click="handleChat"
        />
        
        <!-- 联系方式（复用profile组件） -->
        <ContactList 
          :contacts="contacts" 
          :showWechat="true"
          @contact-click="handleContactClick" 
        />
        
        <!-- 数据统计（复用profile组件） -->
        <StatsRow :stats="stats" @stat-click="handleStatClick" />
        
        <!-- 会员卡片：未开通时显示赠送引导卡，已开通时显示荣誉冠名卡 -->
        <GiftInviteCard 
          v-if="!isPro"
          :loading="giftLoading"
          @gift-click="handleGiftPayment"
        />
        <VipHonorCard 
          v-else
          :userName="userInfo.name.toUpperCase()"
          :expireDate="vipExpireDate"
          :sponsorAvatar="sponsorInfo.avatar"
          :sponsorName="sponsorInfo.name"
        />
      </view>

      <!-- 主理项目 -->
      <view class="section-title">主理项目 / Projects</view>
      <view class="project-list">
        <view v-if="projects.length === 0" class="empty-tip">暂无主理项目</view>
        <ProjectCard 
          v-for="(project, index) in projects" 
          :key="index"
          :project="project"
          @project-click="handleProjectClick"
          @bp-request="handleBpRequest"
          @roadshow-request="handleRoadshow"
          @business-request="handleBusiness"
        />
      </view>

      <!-- 即将参加（复用profile组件） -->
      <view class="section-title">即将参加 / Upcoming</view>
      <view class="ticket-wrapper">
        <scroll-view class="ticket-scroll" scroll-x :show-scrollbar="false" v-if="upcomingTickets.length > 0">
          <view class="ticket-container">
            <UserTicketCard 
              v-for="(ticket, index) in upcomingTickets" 
              :key="index" 
              :ticket="ticket" 
              @join-click="handleJoinActivity"
            />
          </view>
        </scroll-view>
        <view v-else class="empty-tip">暂无即将参加的活动</view>
      </view>

      <!-- 历史活动（复用profile组件） -->
      <view class="section-title" style="margin-top: 48rpx;">历史活动 / Past</view>
      <HistoryList 
        v-if="historyList.length > 0"
        :historyList="historyList" 
        @review-click="handleReviewClick" 
        @photos-click="handlePhotosClick"
      />
      <view v-else class="empty-tip">暂无历史活动记录</view>

      <!-- 心愿单（复用profile组件） -->
      <view class="section-title">喜欢的 AI 产品 / Favorites</view>
      <WishList v-if="wishList.length > 0" :wishList="wishList" @wish-click="handleWishClick" />
      <view v-else class="empty-tip">暂无喜欢的 AI 产品</view>
    </view>

    <!-- 底部悬浮栏 -->
    <UserBottomDock 
      :message="dockMessage"
      @exchange-click="handleExchangeCard"
    />
  </view>
</template>

<script>
// 新建组件
import UserProfileCard from '@/components/user-profile/UserProfileCard.vue'
import GiftInviteCard from '@/components/user-profile/GiftInviteCard.vue'
import VipHonorCard from '@/components/user-profile/VipHonorCard.vue'
import ProjectCard from '@/components/user-profile/ProjectCard.vue'
import UserBottomDock from '@/components/user-profile/UserBottomDock.vue'
import UserTicketCard from '@/components/user-profile/UserTicketCard.vue'

// 复用profile组件
import ContactList from '@/components/profile/ContactList.vue'
import StatsRow from '@/components/profile/StatsRow.vue'
import HistoryList from '@/components/profile/HistoryList.vue'
import WishList from '@/components/profile/WishList.vue'

export default {
  components: {
    UserProfileCard,
    GiftInviteCard,
    VipHonorCard,
    ProjectCard,
    UserBottomDock,
    UserTicketCard,
    ContactList,
    StatsRow,
    HistoryList,
    WishList
  },
  data() {
    return {
      id: '',
      loading: true,
      isFollowed: false,
      isPro: false,
      giftLoading: false,
      vipExpireDate: '2025.12.31',
      dockMessage: '留言：希望能聊聊合作...',
      
      userInfo: {
        avatar: '',
        level: 'LV.1',
        name: '加载中...',
        badge: '',
        bio: '',
        tags: []
      },
      
      sponsorInfo: {
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sponsor',
        name: '系统助手'
      },
      
      contacts: [],
      
      stats: [
        { value: '0', label: '参与活动' },
        { value: '0', label: '支持产品' },
        { value: '0', label: '关注' },
        { value: '0', label: '粉丝' }
      ],
      
      projects: [],
      
      upcomingTickets: [],
      
      // 修改为 Night 风格的 historyList 默认结构，确保 display 正常
      historyList: [],
      
      historyList: [],
      
      wishList: [],
      myQrCode: '' // [NEW] Store my generated QR code
    }
  },
  onLoad(options) {
    if (options.id) {
      this.id = options.id;
      this.fetchGuestProfile();
    } else {
      uni.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
    }
  },
  methods: {
    async fetchGuestProfile() {
      this.loading = true;
      try {
        const appMain = uniCloud.importObject('app-main');
        const res = await appMain.getGuestProfile({ id: this.id });
        
        if (res.code === 0) {
          const data = res.data;
          this.userInfo = {
            uid: data.associated_uid || '', // [FIX] 变量名修复: guest -> data
            avatar: data.avatar,
            level: 'LV.' + (Math.floor(Math.random() * 5) + 3),
            name: data.name,
            badge: data.type === 'expert' ? 'PRO' : 'VIP',
            bio: data.bio || '暂无简介',
            tags: data.tags || (data.type === 'expert' ? ['AI赛道', '行业专家'] : ['AI爱好者'])
          };
          
          // [Fix] 优先显示关联真实用户的二维码；如果没有，显示已生成的分享二维码
          if (data.invite_qrcode_url) {
              this.myQrCode = data.invite_qrcode_url
          } else if (data.share_qrcode && data.share_qrcode.url) {
              this.myQrCode = data.share_qrcode.url
          }

          // 默认联系方式
          this.contacts = [
            { icon: '📧', label: 'contact@zgc.ai' },
            { icon: '🌐', label: '个人主页' }
          ];

          // 映射项目
          if (data.projects) {
            this.projects = data.projects.map(p => ({
              id: p._id,
              name: p.name,
              role: '创始人',
              description: p.description,
              iconBg: '#' + Math.floor(Math.random()*16777215).toString(16)
            }));
          }

          // 映射即将参加的活动
          if (data.upcoming_activities) {
            this.upcomingTickets = data.upcoming_activities.map(a => ({
              title: a.title,
              date: new Date(a.start_date).toLocaleDateString(),
              location: a.location || '线上',
              cover: a.cover_image,
              status: 'upcoming'
            }))
          }

          // 映射历史活动
          if (data.past_activities) {
            this.historyList = data.past_activities.map(a => ({
              id: a._id,
              title: a.title,
              date: new Date(a.start_date).toLocaleDateString(),
              image: a.cover_image,
              status: '已结束'
            }))
          }

          // 映射喜欢的 AI 产品
          if (data.liked_products) {
            this.wishList = data.liked_products.map(p => ({
              id: p._id,
              name: p.name,
              image: p.cover_image,
              price: p.price ? `$${p.price}` : 'Free'
            }))
          }

          // 随机一些统计数据
          this.stats = [
            { value: (data.past_activities ? data.past_activities.length : 0) + (data.upcoming_activities ? data.upcoming_activities.length : 0), label: '参与活动' },
            { value: data.projects ? data.projects.length : 0, label: '支持产品' },
            { value: Math.floor(Math.random() * 500) + 100, label: '关注' },
            { value: (Math.random() * 10).toFixed(1) + 'k', label: '粉丝' }
          ];
        } else {
          uni.showToast({ title: res.message, icon: 'none' });
        }
      } catch (e) {
        console.error('Fetch Guest Profile Error:', e);
        uni.showToast({ title: '加载失败', icon: 'none' });
      } finally {
        this.loading = false;
      }
    },
    handleBack() {
      uni.navigateBack()
    },
    async handleQrClick() {
      // 1. 如果已经生成，直接预览
      if (this.myQrCode) {
        uni.previewImage({
            urls: [this.myQrCode],
            current: this.myQrCode
        })
        return
      }

      console.log('点击了邀请按钮 (OtherProfile)')
      uni.showLoading({ title: '生成中...', mask: true })
      
      try {
        let res;
        
        // [Logic Branch]
        // 1. If this is a Registered User (associated_uid exists) -> Try to get THEIR Invite Code
        // NOTE: We cannot generate their invite code if they haven't done it themselves. 
        // So we only use handleQrClick to generate a SHARE code if the invite code is missing.
        
        // Revised Logic:
        // Always try specific Guest Share Code if no User Invite Code is available.
        
        if (this.userInfo.uid) {
             // Have user ID, but code missing (otherwise step 1 returned).
             // We can't generate invite code for them. Fallback to share code.
             const appMain = uniCloud.importObject('app-main')
             res = await appMain.generateShareQrcode({ id: this.id })
        } else {
             // Fake Guest -> Generate Share Code
             const appMain = uniCloud.importObject('app-main')
             res = await appMain.generateShareQrcode({ id: this.id })
        }
        
        /* 
        const userCenter = uniCloud.importObject('user-center')
        // 增加超时处理
        const res = await Promise.race([
            userCenter.getInviteQrcode(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('请求超时')), 15000))
        ])
        */
        
        console.log('二维码生成返回:', res)
        uni.hideLoading()
        
        if (res.code === 0) {
            if (res.data && res.data.qrcode_url) {
                console.log('准备预览:', res.data.qrcode_url)
                const url = res.data.qrcode_url
                
                // 确保 URL 是合法的
                if (!url.startsWith('http')) {
                    uni.showModal({ title: '错误', content: '返回的二维码地址无效: ' + url, showCancel: false })
                    return
                }

                // [Fix] 保存到本地变量，自动更新显示
                this.myQrCode = url

                // 预览二维码
                uni.previewImage({
                    urls: [url],
                    current: url,
                    fail: (err) => {
                        console.error('预览图片失败', err)
                        uni.showModal({ title: '预览失败', content: err.errMsg, showCancel: false })
                    }
                })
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
    
    handleFollow() {
      this.isFollowed = !this.isFollowed
      uni.showToast({ 
        title: this.isFollowed ? '关注成功' : '已取消关注', 
        icon: 'success' 
      })
    },
    
    handleChat() {
      uni.showToast({ title: '打开私信界面', icon: 'none' })
    },
    
    handleContactClick({ index, label }) {
      if (index === 0) {
        // 微信请求
        uni.showToast({ title: '微信请求已发送', icon: 'success' })
      } else {
        uni.showToast({ title: `点击了 ${label}`, icon: 'none' })
      }
    },
    
    handleStatClick(index) {
      const labels = ['参与活动', '支持产品', '关注', '粉丝']
      uni.showToast({ title: labels[index], icon: 'none' })
    },
    
    handleGiftPayment() {
      this.giftLoading = true
      // 模拟支付
      setTimeout(() => {
        this.giftLoading = false
        uni.showToast({ title: '支付成功', icon: 'success' })
        setTimeout(() => {
          this.isPro = true
          this.sponsorInfo.name = '当前用户'
        }, 500)
      }, 1500)
    },
    
    handleProjectClick(project) {
      uni.navigateTo({
        url: '/pages/product-detail/product-detail'
      })
    },
    
    handleBpRequest(project) {
      uni.showToast({ title: 'BP 请求已发送', icon: 'success' })
    },
    
    handleRoadshow(project) {
      uni.showToast({ title: '路演预约已发送', icon: 'success' })
    },
    
    handleBusiness(project) {
      uni.showToast({ title: '商务请求已发送', icon: 'success' })
    },
    
    handleJoinActivity(ticket) {
      uni.switchTab({
        url: '/pages/activity/activity'
      })
    },
    
    handleReviewClick(index) {
      uni.navigateTo({
        url: '/pages/event-review/index'
      })
    },
    
    handlePhotosClick(index) {
      uni.showToast({ title: '查看活动相册', icon: 'none' })
    },
    
    handleWishClick(index) {
      uni.showToast({ title: `查看 ${this.wishList[index].name}`, icon: 'none' })
    },
    
    handleExchangeCard() {
      uni.showToast({ title: '好友请求已发送', icon: 'success' })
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
  padding-bottom: 200rpx;
  position: relative;
  overflow-x: hidden;
}

/* Background Accents */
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
  background: #6C5DD3;
  top: -100rpx;
  left: -200rpx;
  opacity: 0.2;
}

.dot-1 {
  width: 500rpx;
  height: 500rpx;
  background: #CCFF00;
  top: -50rpx;
  right: -100rpx;
  opacity: 0.15;
}

.dot-2 {
  width: 600rpx;
  height: 600rpx;
  background: #FF2E93;
  top: 40%;
  left: -200rpx;
  opacity: 0.15;
}

.dot-3 {
  width: 450rpx;
  height: 450rpx;
  background: #00F0FF;
  bottom: 10%;
  right: -100rpx;
  opacity: 0.15;
}

.back-btn {
  position: fixed;
  top: 60rpx;
  left: 40rpx;
  z-index: 1000;
}

.back-arrow-circle {
  width: 72rpx;
  height: 72rpx;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.back-arrow-circle:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.2);
}

.container {
  max-width: 960rpx;
  margin: 0 auto;
  padding: 40rpx;
  position: relative;
  z-index: 1;
}

.header-card {
  background: rgba(18, 18, 18, 0.6);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 48rpx;
  padding: 0;
  margin-top: 120rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.section-title {
  font-size: 28rpx;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-between;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  margin-bottom: 60rpx;
}

.empty-tip {
  text-align: center;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
  padding: 40rpx 0;
}

.ticket-wrapper {
  position: relative;
  margin: 0 -40rpx;
  padding: 0 40rpx;
}

.ticket-scroll {
  white-space: nowrap;
  padding: 0 40rpx 32rpx 40rpx;
  margin: 0 -40rpx 0 -40rpx;
}

.ticket-container {
  display: inline-flex;
  gap: 20rpx;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  background: #050505;
}

.loader {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid rgba(108, 93, 211, 0.1);
  border-top-color: #6C5DD3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 30rpx;
}


.loading-text {
  font-size: 26rpx;
  color: #6C5DD3;
  opacity: 0.8;
  letter-spacing: 2rpx;
  font-weight: 600;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
