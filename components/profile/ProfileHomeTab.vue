<template>
  <view class="panel">
    <view class="section-title">
      <text>主理项目</text>
      <text class="add-project-btn" @click="$emit('add-project')">继续添加项目</text>
    </view>
    <view class="project-wrapper" v-if="projects.length > 0">
      <scroll-view class="project-scroll" scroll-y="true">
        <view class="project-list">
          <ProjectCard 
            v-for="(project, index) in localProjects" 
            :key="index"
            :project="project"
            :bpStatus="project.bpStatus || 'none'"
            @project-click="$emit('project-click', project)"
            @bp-request="$emit('bp-request', project)"
            @roadshow-request="$emit('roadshow-request', project)"
            @business-request="$emit('business-request', project)"
          />
        </view>
      </scroll-view>
    </view>
    <view v-else class="empty-row">
      <text class="empty-tip">暂无主理项目</text>
      <!-- Ensure 'Add Project' is accessible even when empty, though header has it now. 
           We can keep a different CTA here or rely on header. 
           For better UX, keeping a big CTA in empty state is good. 
           But user asked to move 'Add Project' to right side. 
           Let's keep the empty state CTA as 'Immediate Apply' but maybe align logic. -->
      <text class="apply-link" @click="$emit('add-project')">立即申请</text>
    </view>

    <ProgressCard :progress="progressData" />

    <!-- 即将参加的活动 -->
    <view class="section-title">
      <text>即将参加的活动 ({{ upcomingTickets.length }})</text>
      <text v-if="upcomingTickets.length > 0" class="view-all" @click="$emit('view-all-tickets')">查看全部</text>
    </view>
    
    <view v-if="upcomingTickets.length > 0" class="ticket-wrapper">
      <scroll-view class="ticket-scroll" scroll-x>
        <view class="ticket-container">
          <TicketCard 
            v-for="(ticket, index) in upcomingTickets" 
            :key="index"
            :ticket="ticket"
            @qr-click="$emit('qr-click', ticket)"
          />
        </view>
      </scroll-view>
    </view>
    <view v-else class="empty-row">
      <text class="empty-tip">暂无即将参加的活动</text>
    </view>

    <view class="section-title">
      <text>已参加的活动 ({{ historyList.length }})</text>
    </view>
    
    <HistoryList 
      v-if="historyList.length > 0"
      :historyList="historyList" 
      @review-click="$emit('review-click', $event)" 
      @photos-click="$emit('photos-click', $event)"
    />
    <view v-else class="empty-row">
      <text class="empty-tip">暂无参加过的活动</text>
    </view>


    <view class="section-title">
      <text>心愿单 & 收藏 ({{ wishList.length }})</text>
    </view>
    <WishList v-if="wishList.length > 0" :wishList="wishList" @wish-click="$emit('wish-click', $event)" />
    <view v-else class="empty-row">
      <text class="empty-tip">暂无收藏的产品</text>
    </view>
    <view style="height: 8rpx;"></view>

    <view class="section-title">
      <text>更多功能</text>
    </view>
    
    <view class="identity-section">
      <IdentityApplyItem 
        title="申请成为共建者" 
        subTitle="加入我们，共创未来"
        path="/pages/city-partner/index"
      />
      <IdentityApplyItem 
        title="学生身份认证" 
        subTitle="免票权益"
        actionText="立即认证 >"
        action="go-student-apply"
        @action="$emit('admin-action', $event)"
      />
      <IdentityApplyItem 
        title="嘉宾路演申请" 
        subTitle="分享观点"
        action="go-guest-apply"
        @action="$emit('admin-action', $event)"
      />


    </view>

    <view style="height: 20rpx;"></view>

    <view class="section-title">
      <text>管理后台</text>
    </view>
    <view class="more-functions-card" @tap="$emit('admin-action', 'go-admin-home')">
      <view class="more-functions-left">
        <text class="more-functions-title">管理控制台</text>
      </view>
      <text class="more-functions-arrow">进入 ></text>
    </view>

    <view style="height: 40rpx;"></view>
  </view>
</template>

<script>
import TicketCard from '@/components/profile/TicketCard.vue'
import ProgressCard from '@/components/profile/ProgressCard.vue'
import HistoryList from '@/components/profile/HistoryList.vue'
import WishList from '@/components/profile/WishList.vue'
import LearningCard from '@/components/profile/LearningCard.vue'
import ProjectCard from '@/components/user-profile/ProjectCard.vue'
import IdentityApplyItem from '@/components/profile/IdentityApplyItem.vue'

export default {
  name: 'ProfileHomeTab',
  components: {
    TicketCard,
    ProgressCard,
    HistoryList,
    WishList,
    LearningCard,
    ProjectCard,
    IdentityApplyItem
  },
  props: {
    projects: {
      type: Array,
      default: () => []
    },
    // upcomingTickets: {
    //   type: Array,
    //   default: () => []
    // },
    progressData: {
      type: Object,
      default: () => ({})
    },
    // historyList: {
    //   type: Array,
    //   default: () => []
    // },
    wishList: {
      type: Array,
      default: () => []
    },
    learningData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      upcomingTickets: [],
      historyList: [],
      localProjects: []
    }
  },
  watch: {
    projects: {
      immediate: true,
      handler(newProjects) {
        this.localProjects = JSON.parse(JSON.stringify(newProjects))
        this.checkBpAccessStatus()
      }
    }
  },
  mounted() {
    this.refreshData()
  },
  methods: {
    refreshData() {
      this.loadUserActivities()
      this.checkBpAccessStatus()
    },
    // 加载用户活动历史
    async loadUserActivities() {
      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getUserActivities()
        
        if (res.code === 0 && res.data) {
          const { upcomingActivities, pastActivities } = res.data
          
          if (upcomingActivities) {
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
          
          if (pastActivities) {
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
        console.error('[ProfileHomeTab] 加载用户活动失败:', error)
      }
    },
    // 检查BP访问状态
    async checkBpAccessStatus() {
      if (!this.localProjects || this.localProjects.length === 0) return

      try {
        const projectIds = this.localProjects.map(p => p.id).filter(id => id)
        if (projectIds.length === 0) return

        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.checkBpAccessStatus({ project_ids: projectIds })

        if (res.code === 0 && res.data) {
           this.localProjects.forEach(project => {
             const statusInfo = res.data[project.id]
             if (statusInfo) {
               this.$set(project, 'bpStatus', statusInfo.status || 'none')
             }
           })
        }
      } catch (error) {
        console.error('[ProfileHomeTab] 检查BP访问状态失败:', error)
      }
    },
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
    formatActivityTime(timestamp) {
      if (!timestamp) return '待定'
      const date = new Date(timestamp)
      const now = new Date()
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      if (date.toDateString() === tomorrow.toDateString()) {
        return `明日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
      }
      const daysDiff = Math.floor((date - now) / (24 * 60 * 60 * 1000))
      if (daysDiff >= 0 && daysDiff <= 7) {
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
        return `${weekdays[date.getDay()]} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
      }
      return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
    },
    getMonthName(monthIndex) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      return months[monthIndex] || 'Jan'
    },
    navigateToCoCreation() {
      uni.navigateTo({
        url: '/pages/city-partner/index'
      })
    }
  }
}
</script>

<style scoped>
.panel {
  animation: fadeIn 0.3s ease;
}

.section-title {
  font-size: 28rpx;
  font-weight: 800;
  color: rgba(241, 241, 241, 0.7);
  margin-bottom: 8rpx;
  display: flex;
  justify-content: space-between;
}

.view-all,
.add-project-btn {
  font-size: 24rpx;
  color: #F9C830;
  font-weight: 600;
  cursor: pointer;
}

.empty-row {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0;
  margin-bottom: 8rpx;
  gap: 12rpx;
}

.empty-tip {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
}

.apply-link {
  font-size: 24rpx;
  color: #F9C830;
  text-decoration: underline;
  cursor: pointer;
  font-weight: 600;
}

.project-wrapper {
  margin-bottom: 8rpx;
}

.list-footer {
  text-align: right;
  padding-right: 8rpx;
  margin-top: 4rpx;
}

.ticket-wrapper {
  position: relative;
  margin: 0 -30rpx;
  padding: 0 30rpx;
}

.ticket-scroll {
  white-space: nowrap;
  padding: 0 30rpx 8rpx 30rpx;
  margin: 0 -30rpx 8rpx -30rpx;
  -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
}

.ticket-container {
  display: inline-flex;
  gap: 20rpx;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 4rpx;
}

.project-scroll {
  max-height: 800rpx;
  position: relative;
}

/* 更多功能卡片 */
.more-functions-card {
  background: rgba(255, 255, 255, 0.03);
  padding: 32rpx 40rpx;
  border-radius: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1rpx solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
}

.more-functions-card:active {
  background: rgba(255, 255, 255, 0.08);
  transform: scale(0.98);
}

.more-functions-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #F1F1F1;
}

.more-functions-subtitle {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 4rpx;
  display: block;
}

.more-functions-arrow {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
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

.identity-section {
    display: flex;
    flex-direction: column;
    gap: 12rpx;
}
</style>
