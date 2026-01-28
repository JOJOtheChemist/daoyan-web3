<template>
  <view class="section">
    <view class="sec-header">
      <view class="sec-title-group">
        <view class="sec-dot"></view>
        <text class="sec-title">创始人 & 团队</text>
      </view>
    </view>

    <scroll-view class="founder-scroll" scroll-x="true" enhanced :show-scrollbar="false">
      <view class="founder-list">
        <view 
          v-for="(founder, index) in founders" 
          :key="index" 
          class="founder-card"
          @tap="handleCardTap(founder)"
        >
          <view class="f-top">
            <image :src="founder.avatar" class="f-avatar"></image>
            <view class="f-info">
              <text class="f-name">{{ founder.name }}</text>
              <text class="f-position">{{ founder.position }}</text>
            </view>
          </view>
          <text class="f-intro">{{ founder.introduction }}</text>
          <view class="f-actions">
            <view 
              class="f-btn btn-follow" 
              :class="{ followed: founder.followed }"
              @tap.stop="handleFollow(index)"
            >
              <text>{{ founder.followed ? '✓ 已关注' : '+ 关注' }}</text>
            </view>
            <view 
              class="f-btn btn-req" 
              :class="{ sent: founder.requested }"
              @tap.stop="handleRequest(index)"
            >
              <text>{{ founder.requested ? '已请求' : '请求联系' }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="team-contact-row">
      <view 
        class="contact-pill-btn btn-business" 
        :class="{ sent: businessRequested }"
        @tap="handleBusinessRequest"
      >
        <text>{{ businessRequested ? '请求已发送 ✓' : '请求商务对接' }}</text>
      </view>
      <view 
        class="contact-pill-btn btn-roadshow" 
        :class="{ sent: roadshowRequested }"
        @tap="handleRoadshowRequest"
      >
        <text>{{ roadshowRequested ? '请求已发送 ✓' : '预约路演' }}</text>
      </view>
      <view 
        class="contact-pill-btn btn-bp" 
        :class="{ sent: bpRequested }"
        @tap="handleBPRequest"
      >
        <text>{{ bpRequested ? 'BP 将发送至邮箱 ✓' : '获取最新融资 BP' }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'founder-cards',
  props: {
    founders: {
      type: Array,
      default: () => [
        {
          name: 'Alex Chen',
          position: 'Founder & CEO',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
          introduction: '前 Adobe 产品经理，10年设计工具经验。',
          followed: false,
          requested: false
        },
        {
          name: 'Sarah Wu',
          position: 'Co-Founder & CTO',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
          introduction: '清华姚班，前 Google Brain 研究员。',
          followed: false,
          requested: false
        }
      ]
    }
  },
  data() {
    return {
      businessRequested: false,
      roadshowRequested: false,
      bpRequested: false
    }
  },
  methods: {
    handleFollow(index) {
      this.$emit('follow', index);
    },
    handleRequest(index) {
      if (this.founders[index].requested) return;
      this.$emit('request-contact', index);
    },
    handleCardTap(founder) {
      this.$emit('founder-tap', founder);
    },
    handleBusinessRequest() {
      if (this.businessRequested) return;
      this.businessRequested = true;
      uni.showToast({ title: '商务对接请求已发送', icon: 'success' });
    },
    handleRoadshowRequest() {
      if (this.roadshowRequested) return;
      this.roadshowRequested = true;
      uni.showToast({ title: '路演预约请求已发送', icon: 'success' });
    },
    handleBPRequest() {
      if (this.bpRequested) return;
      this.bpRequested = true;
      uni.showToast({ title: 'BP 将发送至您的邮箱', icon: 'success' });
    }
  }
}
</script>

<style scoped>
.section {
  padding: 0 40rpx;
  margin-bottom: 40rpx;
}

.sec-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.sec-title-group {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.sec-dot {
  width: 12rpx;
  height: 36rpx;
  background: #F9C830;
  border-radius: 8rpx;
}

.sec-title {
  font-size: 36rpx;
  font-weight: 800;
  color: #F1F1F1;
}

.founder-scroll {
  white-space: nowrap;
  margin-bottom: 32rpx;
  margin-right: -40rpx;
}

.founder-scroll::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.founder-list {
  display: inline-flex;
  gap: 24rpx;
  padding-right: 40rpx;
}

.founder-card {
  width: 560rpx;
  background: linear-gradient(135deg, #1E1E1E 0%, #121212 100%);
  border-radius: 48rpx;
  padding: 40rpx;
  color: #fff;
  position: relative;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.4);
  display: inline-block;
  vertical-align: top;
  border: 1px solid rgba(255, 255, 255, 0.05);
  white-space: normal; /* Reset white-space to allow text wrapping */
}

.f-top {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.f-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  border: 2px solid #F9C830;
}

.f-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.f-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #fff;
}

.f-position {
  font-size: 22rpx;
  color: rgba(255,255,255,0.7);
}

.f-intro {
  display: block;
  font-size: 24rpx;
  opacity: 0.85;
  line-height: 1.5;
  margin-bottom: 32rpx;
  height: 72rpx;
}

.f-actions {
  display: flex;
  gap: 16rpx;
  border-top: 1px solid rgba(255,255,255,0.1);
  padding-top: 24rpx;
}

.f-btn {
  flex: 1;
  padding: 12rpx 0;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.btn-follow {
  background: #F9C830;
  color: #121212;
}

.btn-follow.followed {
  background: #FFFFFF;
  color: #121212;
}

.btn-req {
  background: transparent;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.3);
}

.btn-req.sent {
  background: rgba(255,255,255,0.15);
  border-color: transparent;
  color: rgba(255,255,255,0.7);
}

.team-contact-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.contact-pill-btn {
  flex: 1;
  min-width: 200rpx;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16rpx 0;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #F1F1F1;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-pill-btn.sent {
  background: rgba(108, 93, 211, 0.2);
  color: #A594FD;
  border-color: transparent;
  opacity: 0.6;
}

.btn-business,
.btn-roadshow {
  border-color: rgba(255, 255, 255, 0.2);
}

.btn-bp {
  flex-basis: 100%;
  border-color: rgba(255, 255, 255, 0.2);
}
</style>
