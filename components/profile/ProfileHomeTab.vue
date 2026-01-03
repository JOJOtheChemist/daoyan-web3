<template>
  <view class="panel">
    <!-- 主理项目区域 -->
    <view class="section-title">
      <text>主理项目</text>
    </view>
    <view class="project-list" v-if="projects.length > 0">
      <ProjectCard 
        v-for="(project, index) in projects" 
        :key="index"
        :project="project"
        @project-click="$emit('project-click', project)"
        @bp-request="$emit('bp-request', project)"
        @roadshow-request="$emit('roadshow-request', project)"
        @business-request="$emit('business-request', project)"
      />
    </view>
    <view v-else class="empty-tip">暂无主理项目</view>

    <view class="section-title">
      <text>即将参加</text>
      <text class="view-all" @click="$emit('view-all-tickets')">查看全部</text>
    </view>
    
    <view class="ticket-wrapper">
      <scroll-view class="ticket-scroll" scroll-x :show-scrollbar="false">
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

    <ProgressCard :progress="progressData" />

    <view class="section-title">
      <text>已参加的活动 ({{ historyList.length }})</text>
    </view>
    
    <HistoryList 
      :historyList="historyList" 
      @review-click="$emit('review-click', $event)" 
      @photos-click="$emit('photos-click', $event)"
    />

    <view class="section-title">
      <text>心愿单 & 收藏</text>
    </view>
    <WishList :wishList="wishList" @wish-click="$emit('wish-click', $event)" />

    <view style="height: 48rpx;"></view>

    <view class="section-title">
      <text>学习进度</text>
      <text class="view-all" @click="$emit('view-all-learning')">ING</text>
    </view>
    <LearningCard :learning="learningData" @click="$emit('learning-click')" />
  </view>
</template>

<script>
import TicketCard from '@/components/profile/TicketCard.vue'
import ProgressCard from '@/components/profile/ProgressCard.vue'
import HistoryList from '@/components/profile/HistoryList.vue'
import WishList from '@/components/profile/WishList.vue'
import LearningCard from '@/components/profile/LearningCard.vue'
import ProjectCard from '@/components/user-profile/ProjectCard.vue'

export default {
  name: 'ProfileHomeTab',
  components: {
    TicketCard,
    ProgressCard,
    HistoryList,
    WishList,
    LearningCard,
    ProjectCard
  },
  props: {
    projects: {
      type: Array,
      default: () => []
    },
    upcomingTickets: {
      type: Array,
      default: () => []
    },
    progressData: {
      type: Object,
      default: () => ({})
    },
    historyList: {
      type: Array,
      default: () => []
    },
    wishList: {
      type: Array,
      default: () => []
    },
    learningData: {
      type: Object,
      default: () => ({})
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
  gap: 32rpx;
  margin-bottom: 48rpx;
}

.empty-tip {
  text-align: center;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
  padding: 40rpx 0;
  margin-bottom: 48rpx;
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
