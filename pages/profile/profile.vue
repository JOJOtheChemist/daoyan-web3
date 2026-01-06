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
      />

      <!-- 吸顶切换栏 -->
      <StickyTabs :tabs="tabs" @tab-change="handleTabChange" />

      <!-- 动态面板 -->
      <view v-if="currentTab === 0" class="panel">
        <ProfileHomeTab 
          :projects="projects"
          :upcomingTickets="upcomingTickets"
          :progressData="progressData"
          :historyList="historyList"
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
import ProfileHeader from '@/components/profile/ProfileHeader.vue'
import StickyTabs from '@/components/profile/StickyTabs.vue'
import RequestList from '@/components/profile/RequestList.vue'
import ReviewList from '@/components/profile/ReviewList.vue'
import NightBottomBar from '@/components/night/night-bottom-bar.vue'
import ProfileHomeTab from '@/components/profile/ProfileHomeTab.vue'
import BackgroundAccents from '@/components/common/BackgroundAccents.vue'
import { updatePartners } from '@/utils/db-seed.js'
import { 
  processIdentityTags,
  mapProjects,
  mapFavoriteProducts,
  handleQrCodePreview,
  generateInviteQrCode,
  loadProfileFromCache,
  saveProfileToCache,
  loadMembershipStatus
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
    RequestList,
    ReviewList,
    NightBottomBar,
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
      upcomingTickets: [], // 即将参加的活动（从后端加载）
      progressData: {
        label: '下一张免票进度',
        current: 0,
        total: 1000,
        remaining: 1,
        code: '点击生成'
      },
      historyList: [], // 历史活动（从后端加载）
      wishList: [], // 心愿单
      learningData: null, // 学习数据（从后端加载）
      requestList: [], // BP请求列表
      reviewList: [] // 评价列表（从后端加载）

    }
  },
  onShow() {
    uni.hideTabBar()
    this.loadUserInfo()
    this.loadBpRequests() // 加载BP请求
    this.loadUserActivities() // 加载用户活动历史
    this.loadMyReviews() // 加载用户评价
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
          // 使用 helper 函数处理身份显示
          const { badge, tags } = processIdentityTags(user)

          this.userInfo = {
            uid: user._id,
            guest_id: user.guest_id,
            avatar: user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user._id,
            name: user.nickname || '创客',
            level: 'LV.1', // 默认等级
            badge,
            bio: user.bio || '探索科技与创新的未来',
            tags
          }

          // 映射实时统计数据
          if (user.stats) {
            this.stats[0].value = user.stats.activityCount || 0
            this.stats[1].value = user.stats.productCount || 0
            this.stats[2].value = user.stats.followingCount || 0
            this.stats[3].value = user.stats.followersCount || 0
            
            // 使用 helper 函数映射收藏产品
            if (user.stats.favProducts) {
              this.wishList = mapFavoriteProducts(user.stats.favProducts)
            }
          }

          // [NEW] 更新积分 and Progress
          const currentScore = user.score || 0
          this.wallet.points = currentScore
          
          const currentBalance = user.balance || 0
          this.wallet.earnings = currentBalance.toString()
          
          // 更新免票进度
          const TICKET_COST = 1000
          
          this.progressData.current = currentScore
          this.progressData.total = TICKET_COST
          
          const POINTS_PER_INVITE = 1000
          if (currentScore >= TICKET_COST) {
            this.progressData.remaining = 0
          } else {
            const pointsNeeded = TICKET_COST - currentScore
            this.progressData.remaining = Math.ceil(pointsNeeded / POINTS_PER_INVITE)
          }

          if (user.my_invite_code) {
            this.progressData.code = user.my_invite_code
          } else {
             this.progressData.code = '点击生成' 
          }

          // Map social links to contacts
          if (user.social_links && user.social_links.length > 0) {
              this.contacts = user.social_links.map(link => {
                  let label = link.value
                  let icon = '🔗'
                  if (link.type === 'github') { label = 'GitHub'; icon = '' }
                  if (link.type === 'twitter') { label = 'Twitter'; icon = '' }
                  if (link.type === 'linkedin') { label = 'LinkedIn'; icon = '' }
                  if (link.type === 'wechat') { label = '微信'; icon = '' }
                  if (link.type === 'website') { label = '个人站'; icon = '🌐' }
                  if (link.type === 'xiaohongshu') { label = '小红书'; icon = '📕' }
                  if (link.type === 'douyin') { label = '抖音'; icon = '🎵' }
                  if (link.type === 'jike') { label = '即刻'; icon = '🟡' }
                  
                  return {
                      type: link.type,
                      label: label,
                      value: link.value,
                      icon: icon
                  }
              })
          } else {
              this.contacts = []
          }

          // Use helper function to map Projects
          this.projects = mapProjects(user.projects || [])

          // Use helper function to update Cache
          saveProfileToCache('userInfo', user)

          // [NEW] Load Membership Status from Profile Data
          if (user.membership) {
            this.handleMembershipData(user.membership)
          } else {
            // Fallback for older data or if membership wasn't included
            this.checkMembership()
          }
          
          // [NEW] Check BP Access Status (for debugging own requests)
          this.checkBpAccessStatus()
        }
      } catch (e) {
        console.error('[profile] 加载信息失败:', e)
        // Use helper function to load from Local Cache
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
          this.contacts = storedInfo.social_links.map(link => {
              let label = link.value
              let icon = '🔗'
              if (link.type === 'github') { label = 'GitHub'; icon = '' }
              if (link.type === 'twitter') { label = 'Twitter'; icon = '' }
              if (link.type === 'linkedin') { label = 'LinkedIn'; icon = '' }
              if (link.type === 'wechat') { label = '微信'; icon = '' }
              if (link.type === 'website') { label = '个人站'; icon = '🌐' }
              if (link.type === 'xiaohongshu') { label = '小红书'; icon = '📕' }
              if (link.type === 'douyin') { label = '抖音'; icon = '🎵' }
              if (link.type === 'jike') { label = '即刻'; icon = '🟡' }
              
              return {
                  type: link.type,
                  label: label,
                  value: link.value,
                  icon: icon
              }
          })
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
      const TICKET_COST = 1000
      if (currentScore >= TICKET_COST) {
          this.progressData.remaining = 0
      } else {
          this.progressData.remaining = Math.ceil((TICKET_COST - currentScore) / 1000)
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
      const res = await loadMembershipStatus()
      if (res.success) {
        this.isMember = res.isMember
        // Dynamically update Level Display and Membership Info
        if (this.isMember) {
          this.userInfo.level = 'PRO'
          this.vipInfo = {
            type: 'PRO 会员',
            expireDate: res.expiredAt ? new Date(res.expiredAt).toLocaleDateString() : '永久',
            renewTag: '会员权益中'
          }
        } else {
          this.vipInfo = {
            type: '普通用户',
            expireDate: '-',
            renewTag: '限时 0.1 元'
          }
        }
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
    async handleIgnoreRequest(index) {
      const request = this.requestList[index]
      if (!request) return

      // 如果是查看BP的请求（我申请别人的）
      if (request.type === 'bp_view') {
        // 如果是已批准的请求，调用婉拒接口
        if (request.status === 1 && request.isViewAction) {
          try {
            const result = await declineBpRequest(request.requestId)
            if (result.success) {
              this.requestList.splice(index, 1)
              this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
            }
          } catch (e) {
            console.error('婉拒失败', e)
          }
        } else {
          // 其他状态直接从列表移除
          this.requestList.splice(index, 1)
          this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
        }
        return
      }

      // 如果是已处理的别人申请我的请求，直接移除
      if (request.status !== 0) {
        this.requestList.splice(index, 1)
        this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
        return
      }

      // 如果是待处理的别人申请我的请求，忽略 = 拒绝
      uni.showModal({
        title: '拒绝申请',
        content: '确定要拒绝对方的申请吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
                const result = await rejectBpRequest(request.requestId)
                if (result.success) {
                    this.requestList.splice(index, 1)
                    this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
                }
            } catch (e) {
                console.error('拒绝失败', e)
            }
          }
        }
      })
    },
    async handleApproveRequest(index) {
      const request = this.requestList[index]
      if (!request || !request.requestId) {
        uni.showToast({ title: '请求信息无效', icon: 'none' })
        return
      }

      // 如果是查看BP的请求（我申请查看别人的）
      if (request.type === 'bp_view') {
        if (request.isViewAction) {
           // 调用查看逻辑
           await viewBpDocument(request.projectId)
           // 查看后立即从列表移除，标记为已读
           this.requestList.splice(index, 1)
           this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
        }
        return
      }

      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.handleBpRequest({
          request_id: request.requestId,
          action: 'approve'
        })

        if (res.code === 0) {
          uni.showToast({ title: '已批准访问请求', icon: 'success' })
          this.requestList.splice(index, 1)
          this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
        } else {
          uni.showToast({ title: res.message || '操作失败', icon: 'none' })
        }
      } catch (error) {
        console.error('[profile] 批准请求失败:', error)
        uni.showToast({ title: '操作失败，请重试', icon: 'none' })
      }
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
      }
    },
    handleViewAllTickets() {
      uni.navigateTo({
        url: '/pages/activity/my-tickets/my-tickets'
      })
    },

    // BP请求相关方法
    async loadBpRequests() {
      try {
        // 并行加载：别人申请我的(pending) + 我申请别人的(history)
        const [pendingRequests, myRequests] = await Promise.all([
            loadPendingBpRequests(),
            loadMyBpRequests()
        ])
        
        // 过滤我的请求：只显示已批准或被拒绝的，或者所有
        // 用户需求：如果已同意的话，就是已同意，然后被同意看bp了，也显示在那里
        // loadMyBpRequests 已经格式化好了
        
        // 合并列表
        this.requestList = [...pendingRequests, ...myRequests]
        // 只计算未读的请求数量
        this.tabs[1].badge = this.requestList.filter(r => !r.isRead).length
      } catch (error) {
        console.error('[profile] 加载BP请求失败:', error)
      }
    },

    // 加载用户活动历史
    async loadUserActivities() {
      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getUserActivities()
        
        if (res.code === 0 && res.data) {
          const { upcomingActivities, pastActivities } = res.data
          
          // 处理即将参加的活动（upcomingTickets）
          if (upcomingActivities && upcomingActivities.length > 0) {
            this.upcomingTickets = upcomingActivities.map(activity => ({
              tag: activity.category || 'EVENT',
              tagBg: this.getCategoryColor(activity.category).bg,
              tagColor: this.getCategoryColor(activity.category).color,
              title: activity.title || activity.name,
              time: this.formatActivityTime(activity.start_time),
              location: activity.location || '待定',
              ticketId: activity.ticket_id || '-',
              activityId: activity._id
            }))
          }
          
          // 处理历史活动（historyList）
          if (pastActivities && pastActivities.length > 0) {
            this.historyList = pastActivities.map(activity => {
              const date = new Date(activity.start_time)
              return {
                day: date.getDate().toString(),
                month: this.getMonthName(date.getMonth()),
                tag: activity.category || '活动',
                title: activity.title || activity.name,
                location: activity.location || '线上',
                reviewed: activity.reviewed || false,
                activityId: activity._id
              }
            })
          }
        }
      } catch (error) {
        console.error('[profile] 加载用户活动失败:', error)
        // 失败时保持空数组，不显示硬编码数据
      }
    },

    // 加载用户评价
    async loadMyReviews() {
      try {
        const appMain = uniCloud.importObject('app-main')
        const res = await appMain.getMyReviews({
          page: 1,
          page_size: 20
        })
        
        if (res.code === 0 && res.data && res.data.reviews) {
          // 格式化评价数据为 ReviewList 组件需要的格式
          this.reviewList = res.data.reviews.map(review => {
            // 生成星级显示
            const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)
            
            // 格式化日期
            const date = new Date(review.created_at)
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            
            return {
              targetName: review.activity_name,
              targetIcon: review.activity_icon || 'https://api.dicebear.com/7.x/shapes/svg?seed=' + review.activity_id,
              stars: stars,
              content: review.review_text || '好评！',
              date: formattedDate,
              likes: review.helpful_count || 0,
              activityId: review.activity_id,
              reviewId: review.review_id
            }
          })
        }
      } catch (error) {
        console.error('[profile] 加载用户评价失败:', error)
        this.reviewList = []
      }
    },


    // 辅助方法：根据分类获取颜色
    getCategoryColor(category) {
      const colorMap = {
        'WORKSHOP': { bg: '#E0C3FC', color: '#6C5DD3' },
        'CONFERENCE': { bg: '#FEF3C7', color: '#B45309' },
        'MEETUP': { bg: '#D1FAE5', color: '#059669' },
        'TECH': { bg: '#DBEAFE', color: '#1E40AF' },
        'SOCIAL': { bg: '#FCE7F3', color: '#BE185D' }
      }
      return colorMap[category] || { bg: '#F3F4F6', color: '#374151' }
    },

    // 辅助方法：格式化活动时间
    formatActivityTime(timestamp) {
      if (!timestamp) return '待定'
      const date = new Date(timestamp)
      const now = new Date()
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      
      // 判断是否是明天
      if (date.toDateString() === tomorrow.toDateString()) {
        return `明日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
      }
      
      // 判断是否是本周
      const daysDiff = Math.floor((date - now) / (24 * 60 * 60 * 1000))
      if (daysDiff >= 0 && daysDiff <= 7) {
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
        return `${weekdays[date.getDay()]} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
      }
      
      // 其他情况显示完整日期
      return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
    },

    // 辅助方法：获取月份缩写
    getMonthName(monthIndex) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return months[monthIndex] || 'Jan'
    },

    // 检查BP访问状态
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
        // 注意：这里复用了 helper 中的逻辑，但我们需要批量查
        // user-center Actions 中已经有了 checkBpAccessStatus 支持批量
        const res = await userCenter.checkBpAccessStatus({ project_ids: projectIds })

        if (res.code === 0 && res.data) {
           // 更新 projects 中的 bpStatus
           this.projects.forEach(project => {
             const statusInfo = res.data[project.id]
             if (statusInfo) {
               // 使用 Vue.set 确保响应式
               this.$set(project, 'bpStatus', statusInfo.status || 'none')
             }
           })
        }
      } catch (error) {
        console.error('[profile] 检查BP访问状态失败:', error)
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
