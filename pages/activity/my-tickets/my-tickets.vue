<template>
  <view class="page">
    <view class="nav-bar">
      <view class="back-btn" @click="goBack">
        <text class="icon">←</text>
      </view>
      <text class="title">我的票务</text>
    </view>
    
    <view class="content">
      <view class="tabs">
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 0 }"
          @click="currentTab = 0"
        >
          <text>即将参加</text>
          <view class="indicator" v-if="currentTab === 0"></view>
        </view>
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 1 }"
          @click="currentTab = 1"
        >
          <text>历史票务</text>
          <view class="indicator" v-if="currentTab === 1"></view>
        </view>
      </view>

      <view class="ticket-list" v-if="currentTab === 0">
        <view v-if="upcomingTickets.length > 0" class="list-container">
          <TicketCard 
            v-for="(ticket, index) in upcomingTickets" 
            :key="index"
            :ticket="ticket"
            @qr-click="handleQrClick(ticket)"
          />
        </view>
        <view v-else class="empty-state">
           <text class="empty-text">暂无即将参加的活动</text>
        </view>
      </view>

       <view class="ticket-list" v-if="currentTab === 1">
        <view v-if="historyTickets.length > 0" class="list-container">
           <!-- History tickets can reuse TicketCard or use a different style -->
           <TicketCard 
            v-for="(ticket, index) in historyTickets" 
            :key="index"
            :ticket="ticket"
            :isEnded="true"
             @qr-click="handleQrClick(ticket)"
          />
        </view>
        <view v-else class="empty-state">
           <text class="empty-text">暂无历史票务</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import TicketCard from '@/components/profile/TicketCard.vue'

export default {
  components: {
    TicketCard
  },
  data() {
    return {
      currentTab: 0,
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
      historyTickets: [
         {
          tag: '社交',
          tagBg: '#F3F4F6',
          tagColor: '#666',
          title: '未来派对 Ecosystem',
          time: '11月15日',
          location: '上海 · 外滩艺术中心',
          ticketId: '#112-D'
        }
      ]
    }
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    handleQrClick(ticket) {
        uni.showToast({
            title: `展示票据 ${ticket.ticketId}`,
            icon: 'none'
        })
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #050505;
  color: #fff;
  padding-top: 100rpx; /* Leave space for nav */
}

.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 88rpx; /* Standard nav bar height */
  padding-top: var(--status-bar-height);
  display: flex;
  align-items: center;
  padding-left: 32rpx;
  background: rgba(5, 5, 5, 0.9);
  backdrop-filter: blur(10px);
  z-index: 100;
}

.back-btn {
  font-size: 40rpx;
  margin-right: 32rpx;
}

.title {
  font-size: 32rpx;
  font-weight: 600;
}

.tabs {
  display: flex;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
  margin-bottom: 24rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 24rpx 0;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.6);
  position: relative;
}

.tab-item.active {
  color: #fff;
  font-weight: 600;
}

.indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background: #F9C830;
  border-radius: 4rpx;
}

.content {
  padding: 0 32rpx;
}

.list-container {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
}

.empty-state {
    padding: 100rpx 0;
    text-align: center;
}

.empty-text {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.4);
}
</style>
