<template>
  <view class="page">
    <!-- Background Accents -->
    <BackgroundAccents />
    
    <view class="container">
      <!-- 用户信息卡片区域 -->
      <view class="header-card">
        <ProfileCard :userInfo="userInfo" :qrCode="myQrCode" :isMember="isMember" @qr-click="handleQrClick" />
        <ContactList :contacts="contacts" @contact-click="handleContactClick" />
        <StatsRow :stats="stats" @stat-click="handleStatClick" />
        <WalletCard :vipInfo="vipInfo" :wallet="wallet" :isMember="isMember" @exchange-click="handleExchange" @withdraw-click="handleWithdraw" />
      </view>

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
import ProfileCard from '@/components/profile/ProfileCard.vue'
import ContactList from '@/components/profile/ContactList.vue'
import StatsRow from '@/components/profile/StatsRow.vue'
import WalletCard from '@/components/profile/WalletCard.vue'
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
    ProfileCard,
    ContactList,
    StatsRow,
    WalletCard,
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
      projects: [], // [NEW] Managed Projects
      contacts: [
        { icon: 'Mail', label: 'zhang@ai.com' },
        { icon: 'Web', label: '个人站' },
        { icon: 'Twitter', label: 'Twitter' },
        { icon: 'Note', label: '小红书' },
        { icon: 'Video', label: '抖音' },
        { icon: 'GitHub', label: 'GitHub' },
        { icon: 'LinkedIn', label: 'LinkedIn' },
        { icon: 'Refresh', label: '更新Logo' }
      ],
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
        icon: 'DEGREE',
        title: '未来品牌视觉实战课',
        level: '进阶',
        progress: 75
      },
      requestList: [],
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
    this.loadBpRequests() // 加载BP请求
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

          // 使用 helper 函数映射主理项目
          this.projects = mapProjects(user.projects || [])

          // 使用 helper 函数更新缓存
          saveProfileToCache('userInfo', user)

          // [NEW] 加载会员状态
          this.checkMembership()
          
          // [NEW] 检查BP访问状态 (用于调试自己申请自己)
          this.checkBpAccessStatus()
        }
      } catch (e) {
        console.error('[profile] 加载信息失败:', e)
        // 使用 helper 函数从本地缓存加载
        const storedInfo = loadProfileFromCache('userInfo')
        if (storedInfo) {
          this.loadUserInfoFromCache(storedInfo)
        }
      }
    },
    loadUserInfoFromCache(storedInfo) {
      // 使用 helper 函数处理身份显示
      const { badge, tags } = processIdentityTags(storedInfo)

      this.userInfo = {
        avatar: storedInfo.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + storedInfo.uid,
        name: storedInfo.nickname || '创客',
        level: 'LV.1', // 默认等级
        badge,
        bio: storedInfo.bio || '探索科技与创新的未来',
        tags
      }
      this.checkMembership()
    },
    async checkMembership() {
      const res = await loadMembershipStatus()
      if (res.success) {
        this.isMember = res.isMember
        // 动态更新等级显示和会员信息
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
      // 如果切换到待办，清除红点
      if (index === 1) {
        this.tabs[1].badge = 0
      }
    },
    async handleQrClick() {
      // 使用 helper 函数预览二维码
      if (this.myQrCode) {
        handleQrCodePreview(this.myQrCode)
        return
      }

      // 使用 helper 函数生成邀请二维码
      const result = await generateInviteQrCode()
      if (result.success && result.qrCode) {
        this.myQrCode = result.qrCode
        uni.showToast({ title: '已生成，点击可预览', icon: 'success' })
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

.header-card {
  background: #121212;
  border-radius: 48rpx;
  padding: 0;
  margin-top: 100rpx;
  margin-bottom: 8rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
  position: relative;
}

.stats-row {
  display: flex;
  padding: 0 40rpx 8rpx 40rpx;
  border-top: 2rpx dashed rgba(255, 255, 255, 0.05);
  border-bottom: 2rpx dashed rgba(255, 255, 255, 0.05);
  margin: 0;
  background: transparent;
  position: relative;
  z-index: 1;
}


.header-card::after {
  content: '';
  position: absolute;
  bottom: -50rpx;
  right: -50rpx;
  width: 250rpx;
  height: 250rpx;
  background: radial-gradient(circle, rgba(204, 255, 0, 0.08) 0%, transparent 70%);
  filter: blur(50rpx);
  pointer-events: none;
  z-index: 0;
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
