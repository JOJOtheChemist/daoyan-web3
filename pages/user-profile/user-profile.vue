<template>
  <view class="page">
    <!--  Background Accents -->
    <BackgroundAccents />
    
    <!-- Back Button -->
    <BackButton @click="handleBack" />
    
    <!-- Loading Overlay -->
    <LoadingOverlay :visible="loading" text="加载个人主页..." />

    <view class="container" v-if="!loading">
      <!-- 用户信息卡片区域 -->
      <view class="header-card">
        <UserProfileCard 
          :userInfo="userInfo" 
          :isFollowed="isFollowed"
          :qrCode="qrCode"
          @qr-click="handleQrClick"
          @follow-click="handleFollow"
          @chat-click="handleChat"
        />
        
        <ContactList 
          :contacts="contacts" 
          :showWechat="true"
          @contact-click="handleContactClick" 
        />
        
        <StatsRow :stats="stats" @stat-click="handleStatClick" />
      </view>

      <!-- 主理项目 -->
      <SectionTitle title="主理项目 / Projects" />
      <view class="project-list">
        <EmptyTip v-if="projects.length === 0" text="暂无主理项目" />
        <ProjectCard 
          v-for="(project, index) in projects" 
          :key="index"
          :project="project"
          :bpStatus="getBpStatus(project.id)"
          @project-click="handleProjectClick"
          @bp-request="handleBpRequest"
          @roadshow-request="handleRoadshow"
          @business-request="handleBusiness"
        />
      </view>

      <!-- 即将参加 -->
      <SectionTitle title="即将参加 / Upcoming" />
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
        <EmptyTip v-else text="暂无即将参加的活动" />
      </view>

      <!-- 历史活动 -->
      <SectionTitle title="历史活动 / Past" :customStyle="{ marginTop: '48rpx' }" />
      <HistoryList 
        v-if="historyList.length > 0"
        :historyList="historyList" 
        @review-click="handleReviewClick" 
        @photos-click="handlePhotosClick"
      />
      <EmptyTip v-else text="暂无历史活动记录" />

      <!-- 心愿单 -->
      <SectionTitle title="喜欢的 AI 产品 / Favorites" />
      <WishList v-if="wishList.length > 0" :wishList="wishList" @wish-click="handleWishClick" />
      <EmptyTip v-else text="暂无喜欢的 AI 产品" />
    </view>

    <!-- 底部悬浮栏 -->
    <UserBottomDock 
      :message="dockMessage"
      @exchange-click="handleExchangeCard"
    />
  </view>
</template>

<script>
// Components
import UserProfileCard from '@/components/user-profile/UserProfileCard.vue'
import ProjectCard from '@/components/user-profile/ProjectCard.vue'
import UserBottomDock from '@/components/user-profile/UserBottomDock.vue'
import UserTicketCard from '@/components/user-profile/UserTicketCard.vue'
import ContactList from '@/components/profile/ContactList.vue'
import StatsRow from '@/components/profile/StatsRow.vue'
import HistoryList from '@/components/profile/HistoryList.vue'
import WishList from '@/components/profile/WishList.vue'
import BackgroundAccents from '@/components/common/BackgroundAccents.vue'
import BackButton from '@/components/common/BackButton.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import SectionTitle from '@/components/common/SectionTitle.vue'
import EmptyTip from '@/components/common/EmptyTip.vue'

// Helper functions
import { 
  loadGuestInfo, 
  loadGuestActivities,
  handleQrCodePreview,
  generateInviteQrCode,
  generateShareQrCode
} from '@/utils/profileHelpers.js'

// BP Request Manager
import { 
  requestBpAccess,
  viewBpDocument,
  checkBpAccessStatus 
} from '@/composables/useBpRequest.js'

// Constants
import { DEFAULT_CONTACTS } from '@/constants/profileMockData.js'

export default {
  components: {
    UserProfileCard,
    ProjectCard,
    UserBottomDock,
    UserTicketCard,
    ContactList,
    StatsRow,
    HistoryList,
    WishList,
    BackgroundAccents,
    BackButton,
    LoadingOverlay,
    SectionTitle,
    EmptyTip
  },
  
  data() {
    return {
      id: '',
      loading: true,
      userInfo: {},
      stats: [],
      projects: [],
      wishList: [],
      upcomingTickets: [],
      historyList: [],
      isFollowed: false,
      contacts: DEFAULT_CONTACTS,
      dockMessage: '留言：希望能聊聊合作...',
      qrCode: '',
      bpStatusMap: {} // 存储每个项目的BP访问状态
    }
  },
  
  async onLoad(options) {
    if (options.id) {
      this.id = options.id
      await this.fetchProfile()
      this.loadTargetUserQrCode()
    } else {
      uni.showToast({ title: '参数错误', icon: 'none' })
      setTimeout(() => uni.navigateBack(), 1500)
    }
  },
  
  methods: {
    async fetchProfile() {
      console.log('=== fetchProfile START ===')
      console.log('Guest ID:', this.id)
      
      try {
        this.loading = true
        
        const guestResult = await loadGuestInfo(this.id)
        console.log('loadGuestInfo result:', guestResult)
        
        if (!guestResult.success) {
          uni.showToast({ title: guestResult.error || '加载失败', icon: 'none' })
          return
        }
        
        this.userInfo = guestResult.userInfo
        this.stats = guestResult.stats
        this.isFollowed = guestResult.isFollowed || false
        this.projects = guestResult.projects || []
        this.wishList = guestResult.wishList || []
        
        // Note: qrCode is handled by checkViewerQrCode or handleQrClick
        
        console.log('userInfo set:', this.userInfo, 'isFollowed:', this.isFollowed)
        
        
        const activitiesResult = await loadGuestActivities(this.id, guestResult.rawActivities)
        console.log('loadGuestActivities result:', activitiesResult)
        
        if (activitiesResult.success) {
          this.upcomingTickets = activitiesResult.upcomingTickets || []
          this.historyList = activitiesResult.historyList || []
        }

        // 检查项目的BP访问状态
        await this.checkBpAccessStatus()
        
        console.log('=== fetchProfile SUCCESS ===')
      } catch (error) {
        console.error('=== fetchProfile ERROR ===', error)
        uni.showToast({ title: '加载异常', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    
    handleBack() {
      uni.navigateBack()
    },
    
    async handleQrClick() {
      // Use helper function to preview QR code if already generated
      if (this.qrCode) {
        handleQrCodePreview(this.qrCode)
        return
      }

      // Use helper function to generate share QR code for this user/guest
      const result = await generateShareQrCode(this.id)
      if (result.success && result.qrCode) {
        this.qrCode = result.qrCode
        handleQrCodePreview(this.qrCode) // Auto preview after generation
      }
    },
    
    async handleFollow() {
      try {
        const userCenter = uniCloud.importObject('user-center')
        const targetId = this.id
        const targetType = 'guest'
        
        uni.showLoading({ title: this.isFollowed ? '取消中...' : '关注中...', mask: true })
        
        let res
        if (this.isFollowed) {
          res = await userCenter.unfollowUser({ targetId, targetType })
        } else {
          res = await userCenter.followUser({ targetId, targetType })
        }
        
        uni.hideLoading()
        
        if (res.errCode === 0 || res.code === 0) {
          const wasFollowed = this.isFollowed
          this.isFollowed = !wasFollowed
          
          // Update stats count locally for immediate feedback
          const fanStat = this.stats.find(s => s.label === '粉丝')
          if (fanStat) {
            let count = parseInt(fanStat.value) || 0
            
            if (this.isFollowed) {
              // Only increment if a new follow was actually added (res.data.added === true)
              // If res.data.added is undefined (old version), fallback to logic
              if (res.data && res.data.added !== false) {
                fanStat.value = (count + 1).toString()
              } else {
                console.log('[handleFollow] Already followed, count unchanged')
              }
            } else {
              // Unfollowed, decrement
              fanStat.value = Math.max(0, count - 1).toString()
            }
          }
          
          uni.showToast({ 
            title: res.errMsg || res.message || (this.isFollowed ? '已关注' : '已取消关注'), 
            icon: 'success' 
          })
        } else {
          console.error('[handleFollow] Fallback error:', res)
          uni.showToast({ title: res.errMsg || res.message || '操作失败', icon: 'none' })
        }
      } catch (e) {
        uni.hideLoading()
        console.error('Follow error:', e)
        uni.showToast({ title: '操作异常', icon: 'none' })
      }
    },
    
    handleChat() {
      uni.showToast({ title: '打开私信界面', icon: 'none' })
    },
    
    handleContactClick(contact) {
      uni.showToast({ title: `联系方式: ${contact.label}`, icon: 'none' })
    },
    
    handleStatClick(stat) {
      uni.showToast({ title: stat.label, icon: 'none' })
    },
    
    handleProjectClick(project) {
      uni.showToast({ title: `查看项目: ${project.name}`, icon: 'none' })
    },
    
    async handleBpRequest(project) {
      // 检查当前状态
      const currentStatus = this.getBpStatus(project.id)
      
      if (currentStatus === 'approved') {
        // 已批准，直接查看
        const result = await viewBpDocument(project.id)
        return
      } else if (currentStatus === 'pending') {
        // 已申请，提示用户
        uni.showModal({
          title: '请勿重复申请',
          content: '您已提交过申请，请耐心等待对方处理。',
          showCancel: false
        })
        return
      }
      
      // 发送新申请
      const result = await requestBpAccess(project.id, project.name)
      
      if (result.success) {
        // 更新本地状态
        this.$set(this.bpStatusMap, project.id, { status: 'pending', canView: false })
      }
    },
    
    handleRoadshow(project) {
      uni.showToast({ title: `申请路演: ${project.name}`, icon: 'none' })
    },
    
    handleBusiness(project) {
      uni.showToast({ title: `商务合作: ${project.name}`, icon: 'none' })
    },
    
    handleJoinActivity(ticket) {
      const activityId = ticket.activityId || ticket.activity_id || ticket.id
      if (activityId) {
        uni.navigateTo({
          url: `/pages/activity-detail/activity-detail?id=${activityId}`
        })
      }
    },
    
    handleReviewClick(activity) {
      const activityId = activity.activityId || activity.activity_id || activity.id
      if (activityId) {
        uni.navigateTo({
          url: `/pages/activity-detail/activity-detail?id=${activityId}`
        })
      }
    },
    
    handlePhotosClick(activity) {
      uni.showToast({ title: '查看活动照片', icon: 'none' })
    },
    
    handleWishClick(index) {
      const item = this.wishList[index]
      if (item && item.id) {
        uni.navigateTo({
          url: `/pages/product-detail/product-detail?id=${item.id}`
        })
      }
    },
    
    handleExchangeCard() {
      uni.showToast({ title: '好友请求已发送', icon: 'success' })
    },
    
    async loadTargetUserQrCode() {
      if (!this.id) return
      
      try {
        // Use the shared helper to get/generate the QR code for this specific user/guest
        const res = await generateShareQrCode(this.id)
        
        if (res.success && res.qrCode) {
          this.qrCode = res.qrCode
        }
      } catch (e) {
        console.error('Check target user QR error:', e)
      }
    },

  // BP访问请求相关方法
  async checkBpAccessStatus() {
    if (!this.projects || this.projects.length === 0) {
      return
    }

    try {
      const projectIds = this.projects.map(p => p.id).filter(id => id)
      if (projectIds.length === 0) {
        return
      }

      const userCenter = uniCloud.importObject('user-center')
      const res = await userCenter.checkBpAccessStatus({ project_ids: projectIds })

      if (res.code === 0 && res.data) {
        this.bpStatusMap = res.data
      }
    } catch (error) {
      console.error('[user-profile] 检查BP访问状态失败:', error)
    }
  },

  getBpStatus(projectId) {
    const statusInfo = this.bpStatusMap[projectId]
    if (!statusInfo) {
      return 'none'
    }
    return statusInfo.status || 'none'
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
</style>
