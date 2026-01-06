<template>
  <view class="panel">
    <view class="section-title">
      <text>主理项目</text>
      <text class="add-project-btn" @click="$emit('add-project')">继续添加项目</text>
    </view>
    <view class="project-wrapper" v-if="projects.length > 0">
      <view class="project-list">
        <ProjectCard 
          v-for="(project, index) in projects" 
          :key="index"
          :project="project"
          :bpStatus="project.bpStatus || 'none'"
          @project-click="$emit('project-click', project)"
          @bp-request="$emit('bp-request', project)"
          @roadshow-request="$emit('roadshow-request', project)"
          @business-request="$emit('business-request', project)"
        />
      </view>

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
      <text>管理后台</text>
    </view>
    <view class="more-functions-card" @tap="$emit('admin-action', 'go-admin-home')">
      <view class="more-functions-left">
        <text class="more-functions-title">更多功能</text>
      </view>
      <text class="more-functions-arrow">了解中关村创坛 ></text>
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
  margin-bottom: 8rpx;
  display: flex;
  justify-content: space-between;
}

.view-all,
.add-project-btn {
  font-size: 24rpx;
  color: #CCFF00;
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
  color: #CCFF00;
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
  gap: 8rpx;
  margin-bottom: 8rpx;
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
</style>
