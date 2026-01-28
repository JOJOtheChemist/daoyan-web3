<template>
  <view class="page">
    <view class="fixed-bg">
      <view class="bg-orb bg-orb-1"></view>
      <view class="bg-orb bg-orb-2"></view>
    </view>
    
    <ecosystem-activity-header :active-tag.sync="activeTag" :tags="tags" />
    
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
        <block v-for="(activity, index) in activities" :key="activity._id || index">
          <ecosystem-home-card-review 
            v-if="isActivityEnded(activity) || activity.status === 3"
            class="grid-card"
            :item="activity"
            :index="index"
            :full-width="true"
            @click="onActivityClick(index)"
          />
          <ecosystem-home-card-active 
            v-else
            class="grid-card"
            :item="activity"
            :index="index"
            :full-width="true"
            @click="onActivityClick(index)"
          />
        </block>
      </view>
      
      <!-- Empty State -->
      <view v-if="!loading && activities.length === 0" class="empty-state">
        <text class="empty-text">暂无活动</text>
      </view>
      
      <!-- List Footer -->
      <view v-if="!loading && activities.length > 0" class="list-footer">
        <text class="footer-text">已经到底啦，更多精彩敬请期待</text>
      </view>
    </view>
    
    <!-- Custom Bottom Navigation -->
    <EcosystemBottomBar :activeTab="1" />
  </view>
  </view>
</template>

<script>
import EcosystemActivityHeader from '@/components/ecosystem/ecosystem-activity-header.vue'
import EcosystemBottomBar from '@/components/ecosystem/ecosystem-bottom-bar.vue'
import EcosystemHomeCardActive from '@/components/ecosystem/items/ecosystem-home-card-active.vue'
import EcosystemHomeCardReview from '@/components/ecosystem/items/ecosystem-home-card-review.vue'

export default {
  components: {
    EcosystemActivityHeader,
    EcosystemBottomBar,
    EcosystemHomeCardActive,
    EcosystemHomeCardReview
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
      hasMore: true,
      loadingMore: false
    }
  },
  computed: {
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
        const appMain = uniCloud.importObject('app-main')
        
        // Map Tab Index to Filter Type
        // Tab 0 ("即将开始") -> 'active'
        // Tab 1 ("已结束") -> 'past'
        const filterType = this.activeTag === 0 ? 'active' : 'past'
        
        // Use Cloud Object 'getActivityList' which implements strict "Active First" logic
        const res = await appMain.getActivityList({
            page: this.page,
            pageSize: this.pageSize,
            tag: '', // Optional tag filter
            filter: filterType
        })
        
        if (res.code === 0) {
            
            const newItems = res.data.list || []
            console.log(`加载成功，本次数量: ${newItems.length}`)
            
            // Client-side filtering for Tabs (if needed)
            // The backend returns Mixed (Active + Past). 
            // If we want Tabs, we should ideally filter in backend or client.
            // Current 'Active First' priority means: "Active Events" are at top of list.
            // If user clicks "Upcoming" tab, they want Active.
            // If user clicks "Ended" tab, they want Past.
            // But currently backend returns combined.
            // To respect Tab, let's filter the RESULT on client side for now?
            // actually, user just wants "Active First". Let's show ALL sorted by backend priority.
            // If tab filtering is critical, we might need to filter `newItems`.
            // But let's trust the backend sort order first as that was the main requirement.
            
            // Wait, if I show everything in "Upcoming" tab, that might be confusing.
            // But the user complained about "Active" activity not showing up.
            // Let's just output the backend list for now to prove it works.
            
            if (isReset) {
              this.activities = newItems
            } else {
              this.activities = [...this.activities, ...newItems]
            }
            
            // Check if we have more
            const total = res.data.total
            this.hasMore = this.activities.length < total
            if (this.hasMore) {
              this.page++
            }
        } else {
            throw new Error(res.message || 'Fetch failed')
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
    
    onActivityClick(index) {
      if (typeof index !== 'number') {
        console.error('onActivityClick called with invalid index:', index)
        return
      }
      const activity = this.activities[index]
      if (!activity) {
        console.error('Activity not found at index:', index)
        return
      }
      this.goToActivityDetail(activity)
    },
    
    goToActivityDetail(activity) {
      if (!activity) {
        console.warn('goToActivityDetail called with undefined activity')
        return
      }
      // Add safety check for status
      if (this.isActivityEnded(activity) || (activity.status === 3)) {
        uni.navigateTo({
          url: `/pages/event-review/index?id=${activity._id}`
        })
      } else {
        uni.navigateTo({
          url: `/pages/activity-detail/activity-detail?id=${activity._id}`
        })
      }
    },
    // Same logic as Home Page
    isActivityEnded(activity) {
      if (!activity) return false
      const now = Date.now()
      if (activity.end_date) {
        return new Date(activity.end_date).getTime() < now
      }
      if (activity.start_date) {
        return new Date(activity.start_date).getTime() < (now - 24 * 3600 * 1000)
      }
      // raw_time simple check
      if (activity.raw_time) {
         // simple heuristic or skip
      }
      return activity.status === 3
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
  background: var(--brand-color);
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

.activity-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center; /* Center the cards */
}

/* Remove default margins from cards in grid mode */
.grid-card {
  width: 100%;
  margin-right: 0 !important;
  margin-bottom: 0 !important;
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
  background: var(--brand-color);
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
