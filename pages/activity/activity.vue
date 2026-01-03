<template>
  <view class="page">
    <view class="fixed-bg">
      <view class="bg-orb bg-orb-1"></view>
      <view class="bg-orb bg-orb-2"></view>
    </view>
    
    <night-activity-header :active-tag.sync="activeTag" :tags="tags" />
    
    <view class="container">
      <!-- Loading State -->
      <view v-if="loading" class="loading-container">
        <view class="dot-spin">
          <view class="dot"></view>
          <view class="dot"></view>
          <view class="dot"></view>
        </view>
        <text class="loading-text">正在加载活动...</text>
      </view>
      
      <!-- Activity List using Card Component -->
      <view v-else class="activity-list">
        <night-planet-flow-card-event 
          v-for="activity in formattedActivities" 
          :key="activity.id" 
          :item="activity"
          :is-large="true"
        />
      </view>
      
      <!-- Empty State -->
      <view v-if="!loading && formattedActivities.length === 0" class="empty-state">
        <text class="empty-text">暂无活动</text>
      </view>
      
      <!-- List Footer -->
      <view v-if="!loading && formattedActivities.length > 0" class="list-footer">
        <text class="footer-text">已经到底啦，更多精彩敬请期待</text>
      </view>
    </view>
    
    <!-- Custom Bottom Navigation -->
    <NightBottomBar :activeTab="1" />
  </view>
</template>

<script>
import NightActivityHeader from '@/components/night/night-activity-header.vue'
import NightBottomBar from '@/components/night/night-bottom-bar.vue'
import NightPlanetFlowCardEvent from '@/components/night/night-planet-flow-card-event.vue'

export default {
  components: {
    NightActivityHeader,
    NightBottomBar,
    NightPlanetFlowCardEvent
  },
  data() {
    return {
      activeTag: 0,
      tags: ['即将开始', '已结束'],
      activities: [],
      loading: true,
      
      // Pagination
      page: 1,
      pageSize: 10,
      hasMore: true,
      loadingMore: false
    }
  },
  computed: {
    formattedActivities() {
      // We still need 'now' for display logic (e.g. status text) even if DB filtered
      const now = new Date()
      
      return this.activities.map(activity => ({
        id: activity._id,
        type: 'event',
        title: activity.title,
        image: activity.cover_image,
        tag: this.getStatusText(activity, now),
        tagColor: this.isEnded(activity, now) ? 'rgba(148, 163, 184, 0.8)' : 'rgba(16, 185, 129, 0.8)',
        date: this.formatDate(activity),
        location: activity.location && activity.location.name ? activity.location.name : '线上',
        priceInfo: activity.price > 0 ? `¥${activity.price}` : '免费',
        btnText: this.getButtonText(activity, now),
        isHot: activity.tags && activity.tags.includes('热门')
      }))
    }
  },
  watch: {
    activeTag() {
      // Reset and reload when tag changes
      this.resetAndLoad()
    }
  },
  onShow() {
    uni.hideTabBar()
  },
  created() {
    this.resetAndLoad()
  },
  onReachBottom() {
    if (this.hasMore && !this.loading && !this.loadingMore) {
      this.loadActivities(false)
    }
  },
  methods: {
    resetAndLoad() {
      this.activities = []
      this.page = 1
      this.hasMore = true
      this.loading = true
      this.loadActivities(true)
    },

    async loadActivities(isReset = false) {
      if (!this.hasMore && !isReset) return
      
      if (isReset) {
        this.loading = true
      } else {
        this.loadingMore = true
      }
      
      console.log(`开始加载活动: Tab=${this.activeTag}, Page=${this.page}`)
      
      try {
        const db = uniCloud.database()
        const _ = db.command
        const now = Date.now()
        
        let collection = db.collection('activities').where({
          status: 1
        })
        
        // Filter logic based on tab
        if (this.activeTag === 0) {
          // 即将开始 (Upcoming + In Progress)
          // strict logic: end_date >= now OR (no end_date AND start_date >= now)
          // Simplified: end_date > now. If end_date is missing, usually we assume it ends soon after start.
          // Let's trust 'end_date' is populated (we saw the fix script). 
          // If not, we might miss some, but the fix script runs on upload.
          collection = collection.where({
             end_date: _.gt(now)
          }).orderBy('start_date', 'asc') // Soonest first
        } else {
          // 已结束 (Ended)
          collection = collection.where({
             end_date: _.lte(now)
          }).orderBy('end_date', 'desc') // Most recently ended first
        }
        
        const res = await collection
          .skip((this.page - 1) * this.pageSize)
          .limit(this.pageSize)
          .get()
        
        const newItems = res.result.data
        console.log(`加载成功，本次数量: ${newItems.length}`)
        
        if (isReset) {
          this.activities = newItems
        } else {
          this.activities = [...this.activities, ...newItems]
        }
        
        // Check if we have more
        this.hasMore = newItems.length === this.pageSize
        if (this.hasMore) {
          this.page++
        }
        
      } catch (e) {
        console.error('活动加载失败:', e)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
        this.loadingMore = false
      }
    },
    
    isUpcoming(activity, now) {
      if (!activity.start_date) return false
      const startDate = new Date(activity.start_date)
      return startDate > now
    },
    
    isEnded(activity, now) {
      // Used for display logic
      if (!activity.end_date && !activity.start_date) return false
      const endDate = activity.end_date ? new Date(activity.end_date) : new Date(activity.start_date)
      return endDate < now
    },
    
    getStatusText(activity, now) {
      if (this.isEnded(activity, now)) {
        return '已结束'
      } else if (this.isUpcoming(activity, now)) {
        if (activity.tags && activity.tags.includes('热门')) {
          return '热卖中'
        }
        return '报名中'
      }
      return '进行中'
    },
    
    getButtonText(activity, now) {
      if (this.isEnded(activity, now)) {
        return '精彩回顾'
      } else if (this.isUpcoming(activity, now)) {
        return activity.price > 0 ? '立即报名' : '预约报名'
      }
      return '查看详情'
    },
    
    formatDate(activity) {
      if (!activity.start_date) return '待定'
      
      const date = new Date(activity.start_date)
      const month = date.getMonth() + 1
      const day = date.getDate()
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const weekday = weekdays[date.getDay()]
      
      return `${month}.${day} ${weekday}`
    }
  }
}
</script>

<style>
page {
  background-color: #050505;
}
</style>

<style scoped>
.page {
  min-height: 100vh;
  padding-bottom: 240rpx;
  box-sizing: border-box;
  color: #F1F1F1;
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
  position: relative;
}

.fixed-bg {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-orb {
  position: absolute;
  width: 550rpx;
  height: 550rpx;
  border-radius: 50%;
  filter: blur(150rpx);
  opacity: 0.15;
}

.bg-orb-1 {
  background: #CCFF00;
  top: 15%;
  right: -200rpx;
  animation: float 14s infinite ease-in-out;
}

.bg-orb-2 {
  background: #3A41C6;
  bottom: 15%;
  left: -250rpx;
  animation: float 18s infinite ease-in-out reverse;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(45rpx, -55rpx); }
}

.container {
  padding: 32rpx;
  position: relative;
  z-index: 5;
}

/* Activity List \u0026 Cards */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Loading State */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
  gap: 24rpx;
}

.dot-spin {
  display: flex;
  gap: 12rpx;
}

.dot {
  width: 12rpx;
  height: 12rpx;
  background: #CCFF00;
  border-radius: 50%;
  animation: bounce 0.6s infinite alternate;
}

.dot:nth-child(2) {
  animation-delay: 0.2s;
  background: #4ade80;
}

.dot:nth-child(3) {
  animation-delay: 0.4s;
  background: #3b82f6;
}

@keyframes bounce {
  to { transform: translateY(-12rpx); }
}

.loading-text {
  font-size: 24rpx;
  color: #6B7280;
}

/* Empty State */
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.empty-text {
  font-size: 28rpx;
  color: #6B7280;
}

.list-footer {
  padding: 80rpx 0;
  text-align: center;
}

.footer-text {
  font-size: 24rpx;
  color: #4B5563;
}
</style>
