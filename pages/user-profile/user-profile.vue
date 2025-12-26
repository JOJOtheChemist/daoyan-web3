<template>
  <view class="page">
    <!-- Back Button -->
    <view class="back-btn" @click="handleBack">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
      </svg>
    </view>
    <view class="container">
      <!-- 用户信息卡片区域 -->
      <view class="header-card">
        <UserProfileCard 
          :userInfo="userInfo" 
          :isFollowed="isFollowed"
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
        <scroll-view class="ticket-scroll" scroll-x :show-scrollbar="false">
          <view class="ticket-container">
            <UserTicketCard 
              v-for="(ticket, index) in upcomingTickets" 
              :key="index" 
              :ticket="ticket" 
              @join-click="handleJoinActivity"
            />
          </view>
        </scroll-view>
        <view class="ticket-shadow-left"></view>
        <view class="ticket-shadow-right"></view>
      </view>

      <!-- 历史活动（复用profile组件） -->
      <view class="section-title" style="margin-top: 48rpx;">历史活动 / Past</view>
      <HistoryList 
        :historyList="historyList" 
        @review-click="handleReviewClick" 
        @photos-click="handlePhotosClick"
      />

      <!-- 心愿单（复用profile组件） -->
      <view class="section-title">心愿单 & 收藏 / Wishlist</view>
      <WishList :wishList="wishList" @wish-click="handleWishClick" />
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
      isFollowed: false,
      isPro: false,
      giftLoading: false,
      vipExpireDate: '2025.12.31',
      dockMessage: '留言：希望能聊聊合作...',
      
      userInfo: {
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
        level: 'LV.5',
        name: 'Alex.X',
        badge: 'PRO',
        bio: 'DreamCanvas 创始人 / Web3 建设者 👾',
        tags: ['AI赛道', '连续创业者']
      },
      
      sponsorInfo: {
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sponsor',
        name: '您的昵称'
      },
      
      contacts: [
        { icon: '📧', label: 'alex@ai.com' },
        { icon: '🌐', label: '个人站' },
        { icon: '𝕏', label: 'Twitter' },
        { icon: '📱', label: '小红书' },
        { icon: '🎵', label: '抖音' },
        { icon: '👾', label: 'GitHub' },
        { icon: '💼', label: 'LinkedIn' }
      ],
      
      stats: [
        { value: '12', label: '参与活动' },
        { value: '8', label: '支持产品' },
        { value: '142', label: '关注' },
        { value: '8.9k', label: '粉丝' }
      ],
      
      projects: [
        {
          id: '1',
          name: 'DreamCanvas',
          role: 'Founder',
          description: '专为设计师打造的 AI 灵感生成工作台。',
          iconBg: '#E0C3FC'
        },
        {
          id: '2',
          name: 'AI Talk FM',
          role: '主理人',
          description: '关注 AI 领域的播客频道，链接 10w+ 听众。',
          iconBg: '#C4F82B'
        }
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
      
      historyList: [
        {
          day: '15',
          month: 'Nov',
          tag: '社交',
          title: '未来派对 Night',
          location: '上海 · 外滩艺术中心',
          reviewed: true
        },
        {
          day: '20',
          month: 'Oct',
          tag: '线下',
          title: 'Web3 共建大会',
          location: '北京 · 国家会议中心',
          reviewed: true
        }
      ],
      
      wishList: [
        { icon: '🤖', name: 'ChatGPT+', category: 'AI 软件' },
        { icon: '🎨', name: 'Midjourney', category: 'AI 软件' },
        { icon: '🐰', name: 'Rabbit R1', category: 'AI 硬件' },
        { icon: '🧠', name: 'Claude AI', category: 'AI 软件' },
        { icon: '📍', name: 'AI Pin', category: 'AI 硬件' }
      ]
    }
  },
  methods: {
    handleBack() {
      uni.navigateBack()
    },
    handleQrClick() {
      uni.showToast({ title: '邀请关注', icon: 'none' })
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
  background: #F3F4F8;
}

.page {
  min-height: 100vh;
  background: #F3F4F8;
  padding-bottom: 200rpx;
  position: relative;
}

.back-btn {
  position: fixed;
  top: 60rpx;
  left: 40rpx;
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.container {
  max-width: 960rpx;
  margin: 0 auto;
  padding: 40rpx;
}

.header-card {
  background: #fff;
  border-radius: 48rpx;
  padding: 0;
  margin-top: 120rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.03);
  overflow: hidden;
}

.section-title {
  font-size: 28rpx;
  font-weight: 800;
  color: #9CA3AF;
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

.ticket-shadow-left {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 32rpx;
  width: 60rpx;
  background: linear-gradient(to right, rgba(243, 244, 248, 1), rgba(243, 244, 248, 0));
  pointer-events: none;
  z-index: 1;
}

.ticket-shadow-right {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 32rpx;
  width: 60rpx;
  background: linear-gradient(to left, rgba(243, 244, 248, 1), rgba(243, 244, 248, 0));
  pointer-events: none;
  z-index: 1;
}
</style>
