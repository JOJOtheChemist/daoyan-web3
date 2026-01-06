<template>
  <view class="header-card">
    <ProfileCard 
      :userInfo="userInfo" 
      :qrCode="qrCode" 
      :isMember="isMember" 
      @qr-click="$emit('qr-click')" 
    />
    <ContactList 
      :contacts="contacts" 
      @contact-click="$emit('contact-click', $event)" 
    />
    <StatsRow 
      :stats="stats" 
      @stat-click="$emit('stat-click', $event)" 
    />
    <WalletCard 
      :vipInfo="vipInfo" 
      :wallet="wallet" 
      :isMember="isMember" 
      @exchange-click="$emit('exchange-click')" 
      @withdraw-click="$emit('withdraw-click')" 
      @qr-manage-click="$emit('qr-manage-click')"
    />
  </view>
</template>

<script>
import ProfileCard from './ProfileCard.vue'
import ContactList from './ContactList.vue'
import StatsRow from './StatsRow.vue'
import WalletCard from './WalletCard.vue'

export default {
  name: 'ProfileHeader',
  components: {
    ProfileCard,
    ContactList,
    StatsRow,
    WalletCard
  },
  props: {
    userInfo: {
      type: Object,
      default: () => ({
        avatar: '',
        level: '',
        name: '',
        badge: '',
        bio: '',
        tags: []
      })
    },
    qrCode: {
      type: String,
      default: ''
    },
    isMember: {
      type: Boolean,
      default: false
    },
    contacts: {
      type: Array,
      default: () => []
    },
    stats: {
      type: Array,
      default: () => []
    },
    vipInfo: {
      type: Object,
      default: () => ({
        type: '',
        expireDate: '',
        renewTag: ''
      })
    },
    wallet: {
      type: Object,
      default: () => ({
        points: 0,
        earnings: '0'
      })
    }
  }
}
</script>

<style scoped>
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
</style>
