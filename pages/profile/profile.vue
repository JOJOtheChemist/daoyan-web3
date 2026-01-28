<template>
  <view class="page">
    <!-- Background Accents -->
    <BackgroundAccents />
    
    <view class="container">
      <!-- 用户信息卡片区域 -->
      <ProfileHeader 
        :userInfo="userInfo" 
        :qrCode="myQrCode" 
        :isMember="isMember"
        :contacts="contacts"
        :stats="stats"
        :vipInfo="vipInfo"
        :wallet="wallet"
        @qr-click="handleQrClick"
        @contact-click="handleContactClick"
        @stat-click="handleStatClick"
        @exchange-click="handleExchange"
        @withdraw-click="handleWithdraw"
        @qr-manage-click="handleQrManage"
      />


      <!-- 吸顶切换栏 -->
      <StickyTabs :tabs="tabs" @tab-change="handleTabChange" />

      <!-- 动态面板 -->
      <view v-if="currentTab === 0" class="panel">
        <ProfileHomeTab 
          ref="homeTab"
          :projects="projects"
          :progressData="progressData"
          :wishList="wishList"
          :learningData="learningData"
          @project-click="handleProjectClick"
          @bp-request="handleBpRequest"
          @roadshow-request="handleRoadshow"
          @business-request="handleBusiness"
          @qr-click="handleTicketQrClick"
          @review-click="handleReview"
          @photos-click="handleViewPhotos"
          @wish-click="handleWishClick"
          @learning-click="handleLearningClick"
          @add-project="handleAddProject"
          @admin-action="handleAdminAction"
          @view-all-tickets="handleViewAllTickets"
        />
      </view>

      <!-- 待办面板 -->
      <view v-if="currentTab === 1" class="panel">
        <ProfileRequestTab @badge-update="handleBadgeUpdate" />
      </view>

      <!-- 我的评价面板 -->
      <view v-if="currentTab === 2" class="panel">
        <ProfileReviewTab />
      </view>
    </view>
    <EcosystemBottomBar :activeTab="3" />
  </view>
</template>

<script>
import ProfileHeader from '@/components/profile/ProfileHeader.vue'
import StickyTabs from '@/components/profile/StickyTabs.vue'
import ProfileRequestTab from '@/components/profile/ProfileRequestTab.vue'
import ProfileReviewTab from '@/components/profile/ProfileReviewTab.vue'
import EcosystemBottomBar from '@/components/ecosystem/ecosystem-bottom-bar.vue'
import ProfileHomeTab from '@/components/profile/ProfileHomeTab.vue'
import BackgroundAccents from '@/components/common/BackgroundAccents.vue'

import { 
  processIdentityTags,
  mapProjects,
  mapFavoriteProducts,
  handleQrCodePreview,
  generateInviteQrCode,
  loadProfileFromCache,
  saveProfileToCache,
  loadMembershipStatus,
  mapSocialLinks
} from '@/utils/profileHelpers.js'

// BP Request Manager
import { 
  requestBpAccess,
  approveBpRequest,
  rejectBpRequest,
  declineBpRequest,
  viewBpDocument,
  loadPendingBpRequests,
  loadMyBpRequests,
  checkBpAccessStatus
} from '@/composables/useBpRequest.js'

export default {
  components: {
    ProfileHeader,
    StickyTabs,
    ProfileRequestTab,
    ProfileReviewTab,
    EcosystemBottomBar,
    ProfileHomeTab,
    BackgroundAccents
  },
  data() {
    return {
      currentTab: 0,
      isMember: false,
      userInfo: {
        avatar: '',
        level: '',
        name: '',
        badge: '',
        bio: '',
        tags: []
      },
      projects: [], // 主理项目
      contacts: [], // 联系方式（从后端加载）
      stats: [
        { value: '0', label: '参与活动' },
        { value: '0', label: '支持产品' },
        { value: '0', label: '关注' },
        { value: '0', label: '粉丝' }
      ],
      vipInfo: {
        type: '',
        expireDate: '',
        renewTag: ''
      },
      wallet: {
        points: 0,
        earnings: '0'
      },
      myQrCode: '', // 二维码URL
      tabs: [
        { label: '动态', badge: 0 },
        { label: '待办', badge: 3 },
        { label: '我的评价', badge: 0 }
      ],
      progressData: {
        label: '下一张免票进度',
        current: 0,
        total: 3990,
        remaining: 1,
        code: '点击生成'
      },
      wishList: [], // 心愿单
      learningData: null, // 学习数据（从后端加载）

    }
  },
  onShow() {
    uni.hideTabBar()
    this.loadUserInfo()
    if (this.$refs.homeTab) {
      this.$refs.homeTab.refreshData()
    }
    // loadBpRequests is now handled by components
  },
  onShareAppMessage() {
    return {
      title: '道衍Web3 - 科技与创新的未来',
      path: '/pages/index/index?inviter_id=' + uni.getStorageSync('user_id')
    }
  },
  onShareTimeline() {
    return {
      title: '道衍Web3 - 科技与创新的未来',
      query: 'inviter_id=' + uni.getStorageSync('user_id')
    }
  },
  methods: {
    async loadUserInfo() {
      const token = uni.getStorageSync('uni_id_token')
      if (!token) {
        this.userInfo = { avatar: '', level: '', name: '', badge: '', bio: '', tags: [] }
        return
      }

      try {
        const _this = this
        uni.request({
            url: 'http://localhost:8000/api/v1/users/me',
            method: 'GET',
            header: {
                'Authorization': `Bearer ${token}`
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    const user = res.data
                    // 使用 helper 函数处理身份显示
                    const { badge, tags } = processIdentityTags(user)

                    _this.userInfo = {
                        uid: user.id, // API uses id, not _id
                        guest_id: user.guest_id,
                        avatar: user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id,
                        name: user.nickname || '创客',
                        level: 'LV.1', // 默认等级
                        badge,
                        bio: user.bio || '探索科技与创新的未来',
                        tags
                    }

                    // 映射实时统计数据 (Mock for now or needs backend support)
                    if (user.stats) {
                        _this.stats[0].value = user.stats.activityCount || 0
                        _this.stats[1].value = user.stats.productCount || 0
                        _this.stats[2].value = user.stats.followingCount || 0
                        _this.stats[3].value = user.stats.followersCount || 0
                        
                        // 使用 helper 函数映射收藏产品
                        if (user.stats.favProducts) {
                        _this.wishList = mapFavoriteProducts(user.stats.favProducts)
                        }
                    }

                    // [NEW] 更新积分 and Progress
                    const currentScore = user.score || 0
                    _this.wallet.points = currentScore
                    
                    const currentBalance = user.balance || 0
                    _this.wallet.earnings = currentBalance.toString()
                    
                    // 更新免票进度
                    const TICKET_COST = 3990
                    
                    _this.progressData.current = currentScore
                    _this.progressData.total = TICKET_COST
                    
                    const POINTS_PER_INVITE = 1800
                    if (currentScore >= TICKET_COST) {
                        _this.progressData.remaining = 0
                    } else {
                        const pointsNeeded = TICKET_COST - currentScore
                        _this.progressData.remaining = Math.ceil(pointsNeeded / POINTS_PER_INVITE)
                    }

                    if (user.my_invite_code) {
                        _this.progressData.code = user.my_invite_code
                    } else {
                        _this.progressData.code = '点击生成' 
                    }

                    // Map social links to contacts
                    _this.contacts = mapSocialLinks(user.social_links || [])

                    // Projects mapping (API currently doesn't return projects, need Separate call or Include)
                    // For now, empty or mock if needed.
                    _this.projects = [] 

                    // Use helper function to update Cache
                    saveProfileToCache('userInfo', user)

                    // [NEW] Load Membership Status from Profile Data
                    // Simplified: Assume non-member for now until backend logic exists
                    _this.checkMembership()
                } else {
                    console.error('[profile] API Error:', res)
                }
            },
            fail: (err) => {
                console.error('[profile] Network Error:', err)
                // Fallback to cache
                const storedInfo = loadProfileFromCache('userInfo')
                if (storedInfo) {
                    _this.loadUserInfoFromCache(storedInfo)
                }
            }
        })
      } catch (e) {
        console.error('[profile] 加载信息失败:', e)
        const storedInfo = loadProfileFromCache('userInfo')
        if (storedInfo) {
          this.loadUserInfoFromCache(storedInfo)
        }
      }
    },
    loadUserInfoFromCache(storedInfo) {
      // Use helper function to handle Identity Display
      const { badge, tags } = processIdentityTags(storedInfo)

      this.userInfo = {
        avatar: storedInfo.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + storedInfo.uid,
        name: storedInfo.nickname || '创客',
        level: 'LV.1', // Default Level
        badge,
        bio: storedInfo.bio || '探索科技与创新的未来',
        tags
      }
      
      // Update Contacts from Cache if available
      if (storedInfo.social_links && storedInfo.social_links.length > 0) {
          this.contacts = mapSocialLinks(storedInfo.social_links)
      }

      // Update Points from Cache
      const currentScore = storedInfo.score || 0
      this.wallet.points = currentScore
      
      const currentBalance = storedInfo.balance || 0
      this.wallet.earnings = currentBalance.toString()
      
      // Update Progress from Cache
      this.progressData.current = currentScore
      if (storedInfo.my_invite_code) {
          this.progressData.code = storedInfo.my_invite_code
      }
      
      // Recalculate remaining
      const TICKET_COST = 3990
      const POINTS_PER_INVITE = 1800
      if (currentScore >= TICKET_COST) {
          this.progressData.remaining = 0
      } else {
          this.progressData.remaining = Math.ceil((TICKET_COST - currentScore) / POINTS_PER_INVITE)
      }
      
      if (storedInfo.membership) {
        this.handleMembershipData(storedInfo.membership)
      } else {
        this.checkMembership()
      }
    },
    handleMembershipData(membership) {
      this.isMember = membership.is_member
      // Dynamically update Level Display and Membership Info
      if (this.isMember) {
        this.userInfo.level = 'PRO'
        this.vipInfo = {
          type: 'PRO 会员',
          expireDate: membership.expired_at ? new Date(membership.expired_at).toLocaleDateString() : '永久',
          renewTag: '会员权益中'
        }
      } else {
        this.vipInfo = {
          type: '普通用户',
          expireDate: '-',
          renewTag: '限时 0.1 元'
        }
        if (membership.status === 'expired') {
          this.vipInfo.renewTag = '已过期'
        }
      }
    },
    async checkMembership() {
      // Mocked for local backend migration
      this.isMember = false
      this.vipInfo = {
        type: '普通用户',
        expireDate: '-',
        renewTag: '限时 0.1 元'
      }
    },
    handleTabChange(index) {
      this.currentTab = index
      // If switching to To-Do, clear Red Dot
      if (index === 1) {
        this.tabs[1].badge = 0
      }
    },
    async handleQrClick() {
      // Use helper function to preview QR Code
      if (this.myQrCode) {
        handleQrCodePreview(this.myQrCode)
        return
      }

      // Use helper function to generate Invite QR Code
      const result = await generateInviteQrCode()
      if (result.success && result.qrCode) {
        this.myQrCode = result.qrCode
        uni.showToast({ title: '已生成，点击可预览', icon: 'success' })
      }
    },
    handleContactClick({ index, contact }) {
      if (contact.type === 'wechat') {
          // WeChat handling
          uni.showModal({
              title: '微信号',
              content: `微信号：${contact.value}\n(仅互关/授权好友可见)`,
              showCancel: false,
              confirmText: '复制',
              success: (res) => {
                  if (res.confirm) {
                      uni.setClipboardData({
                          data: contact.value,
                          success: () => uni.showToast({ title: '已复制', icon: 'none' })
                      })
                  }
              }
          })
      } else if (contact.value) {
          // Other links - Copy Value
          uni.setClipboardData({
              data: contact.value,
              success: () => {
                  uni.showToast({ title: `${contact.label || '链接'}已复制`, icon: 'none' })
              }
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
        title: '兑换商城即将上线',
        icon: 'none'
      })
    },
    handleWithdraw() {
      uni.navigateTo({
        url: '/pages/extra/wallet-withdraw'
      })
    },
    handleQrManage() {
      uni.navigateTo({
        url: '/pages/extra/payment-qrcode'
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
    handleBadgeUpdate(count) {
      this.tabs[1].badge = count
    },
    handleProjectClick(project) {
        uni.navigateTo({
            url: `/pages/product-detail/product-detail?id=${project.id}`
        })
    },
    async handleBpRequest(project) {
      // 在个人主页的项目卡片，也是发送申请（不是直接查看）
      if (!project.id) {
        uni.showToast({ title: '项目信息不完整', icon: 'none' })
        return
      }

      // 检查当前状态
      const currentStatus = project.bpStatus || 'none'
      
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
      } else if (currentStatus === 'no-bp') {
         uni.showToast({ title: '暂无BP文件', icon: 'none' })
         return
      }

      // 使用统一的BP请求逻辑
      const result = await requestBpAccess(project.id, project.name)
      
      // 如果申请成功，刷新BP请求列表 和 状态
      if (result.success) {
        // 更新本地状态
        this.$set(project, 'bpStatus', 'pending')
        this.loadBpRequests()
      }
    },
    handleRoadshow(project) {
        uni.showToast({ title: '路演预约已发送', icon: 'success' })
    },
    handleBusiness(project) {
        uni.showToast({ title: '商务请求已发送', icon: 'success' })
    },
    handleAddProject() {
      uni.navigateTo({
        url: '/pages/profile/add-project'
      })
    },
    handleAdminAction(action) {
      if (action === 'go-admin-home') {
        uni.navigateTo({
          url: '/pages/admin/admin-home'
        })
      } else if (action === 'go-student-apply') {
        uni.navigateTo({
           url: '/pages/extra/student-apply/index'
        })
      } else if (action === 'go-guest-apply') {
        uni.navigateTo({
            url: '/pages/guest-share/index'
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

.container {
  width: 100%;
  max-width: 750rpx;
  margin: 0 auto;
  padding: 0 40rpx 8rpx 40rpx;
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
