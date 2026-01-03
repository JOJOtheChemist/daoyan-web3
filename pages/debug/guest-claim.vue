<template>
  <view class="container">
    <view class="header">
      <text class="title">身份认领调试</text>
      <text class="subtitle">将当前登录账号绑定到嘉宾库身份</text>
    </view>

    <view v-if="loading" class="loading">正在加载身份列表...</view>
    
    <scroll-view v-else scroll-y class="list-area">
      <view v-for="(item, index) in guests" :key="item._id" class="guest-item" @click="selectGuest(item)">
        <image :src="item.avatar" class="avatar" mode="aspectFill"></image>
        <view class="info">
          <text class="name">{{ item.name }}</text>
          <text class="title-text">{{ item.title || '暂无头衔' }}</text>
          <view class="tags">
            <text v-for="tag in item.identities" :key="tag" class="tag">{{ tag }}</text>
          </view>
        </view>
        <view class="radio" :class="{ active: selectedId === item._id }"></view>
      </view>
      
      <view v-if="guests.length === 0" class="empty">
        暂无可认领的身份
      </view>
    </scroll-view>

    <view class="footer">
      <button 
        class="claim-btn" 
        :disabled="!selectedId || submitting" 
        :loading="submitting"
        @click="handleClaim"
      >
        确认认领所选身份
      </button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      guests: [],
      loading: true,
      selectedId: '',
      submitting: false
    }
  },
  onLoad() {
    this.fetchGuests()
  },
  methods: {
    async fetchGuests() {
      this.loading = true
      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.getAvailableGuests()
        if (res.code === 0) {
          this.guests = res.data
        } else {
          uni.showToast({ title: res.message, icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    selectGuest(item) {
      this.selectedId = item._id
    },
    async handleClaim() {
      if (!this.selectedId || this.submitting) return
      
      uni.showModal({
        title: '确认认领',
        content: '认领后您的账号将与该身份绑定，昵称和头像将同步更新。',
        success: async (res) => {
          if (res.confirm) {
            this.submitting = true
            try {
              const userCenter = uniCloud.importObject('user-center')
              const result = await userCenter.claimGuest({ guestId: this.selectedId })
              if (result.code === 0) {
                uni.showToast({ title: '认领成功', icon: 'success' })
                // 更新本地存储的用户信息
                const userInfo = uni.getStorageSync('userInfo') || {}
                userInfo.nickname = result.data.nickname
                userInfo.avatar = result.data.avatar
                uni.setStorageSync('userInfo', userInfo)
                
                setTimeout(() => {
                  uni.switchTab({
                    url: '/pages/profile/profile'
                  })
                }, 1500)
              } else {
                uni.showToast({ title: result.message, icon: 'none' })
              }
            } catch (e) {
              uni.showToast({ title: '认领异常', icon: 'none' })
            } finally {
              this.submitting = false
            }
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #050505;
  color: #fff;
  display: flex;
  flex-direction: column;
}

.header {
  padding: 100rpx 40rpx 40rpx;
  background: linear-gradient(180deg, rgba(108, 93, 211, 0.2) 0%, transparent 100%);
}

.title {
  font-size: 48rpx;
  font-weight: 800;
  display: block;
  margin-bottom: 12rpx;
}

.subtitle {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.5);
}

.list-area {
  flex: 1;
  padding: 0 40rpx;
}

.guest-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 24rpx;
  margin-bottom: 24rpx;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50rpx;
  margin-right: 24rpx;
}

.info {
  flex: 1;
}

.name {
  font-size: 32rpx;
  font-weight: 700;
  display: block;
  margin-bottom: 4rpx;
}

.title-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
  display: block;
  margin-bottom: 12rpx;
}

.tags {
  display: flex;
  flex-wrap: wrap;
}

.tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  background: rgba(108, 93, 211, 0.2);
  color: #6C5DD3;
  border-radius: 4rpx;
  margin-right: 8rpx;
  margin-bottom: 8rpx;
}

.radio {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
  border-radius: 20rpx;
}

.radio.active {
  background: #6C5DD3;
  border-color: #6C5DD3;
  position: relative;
}

.radio.active::after {
  content: '';
  width: 16rpx;
  height: 16rpx;
  background: #fff;
  border-radius: 8rpx;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.loading, .empty {
  text-align: center;
  padding: 100rpx;
  color: rgba(255, 255, 255, 0.4);
}

.footer {
  padding: 40rpx;
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
}

.claim-btn {
  background: #6C5DD3;
  color: #fff;
  border-radius: 50rpx;
  height: 100rpx;
  line-height: 100rpx;
  font-weight: 700;
}

.claim-btn[disabled] {
  opacity: 0.5;
  background: #333;
}
</style>
