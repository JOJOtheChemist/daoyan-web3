<template>
  <view class="container">
    <view class="nav-bar">
       <view class="back-btn" @click="goBack">
         <text class="back-icon">←</text>
       </view>
       <text class="nav-title">嘉宾身份认领</text>
     </view>

    <view class="header-section">
      <text class="header-title">请选择您的嘉宾身份</text>
      <text class="header-desc">选择下方身份并提交认证申请</text>
    </view>
    
    <view class="search-bar">
        <input class="search-input" v-model="searchKey" placeholder="搜索姓名..." />
    </view>

    <scroll-view scroll-y class="list-area">
      <view v-if="loading" class="loading">正在加载...</view>
      <block v-else>
          <view 
            v-for="(item, index) in filteredGuests" 
            :key="item._id" 
            class="guest-item" 
            :class="{ selected: selectedId === item._id }"
            @click="selectGuest(item)"
          >
            <image :src="item.avatar || defaultAvatar" class="avatar" mode="aspectFill"></image>
            <view class="info">
              <text class="name">{{ item.name }}</text>
              <text class="title-text">{{ item.title || '暂无头衔' }}</text>
            </view>
            <view class="radio">
                <view v-if="selectedId === item._id" class="check-mark">✓</view>
            </view>
          </view>
          
          <view v-if="filteredGuests.length === 0" class="empty">
            <text>没有找到相关嘉宾</text>
            <view class="manual-apply-entry" @click="showManualForm = true">
                <text class="manual-link">列表中没有我？点击这里手动申请 ></text>
            </view>
          </view>
      </block>
      <view style="height: 200rpx;"></view>
    </scroll-view>

    <view class="footer">
      <button 
        class="claim-btn" 
        :disabled="!selectedId || submitting" 
        :loading="submitting"
        @click="handleClaim"
      >
        提交认领申请
      </button>
      <view class="manual-btn-wrapper" v-if="filteredGuests.length > 0">
           <text class="manual-text" @click="showManualForm = true">列表中没有我？手动申请 ></text>
      </view>
    </view>

    <!-- Manual Apply Modal -->
    <view v-if="showManualForm" class="modal-page">
        <view class="modal-nav">
             <view class="back-btn" @click="showManualForm = false">
                <text class="back-icon">←</text>
             </view>
             <text class="nav-title">手动申请</text>
        </view>
        <view class="form-scroll">
            <view class="form-container">
             <view class="form-item">
               <text class="label">姓名 <text class="required">*</text></text>
               <input class="input" v-model="manualForm.name" placeholder="请输入姓名" />
             </view>
             <view class="form-item">
               <text class="label">头衔 <text class="required">*</text></text>
               <input class="input" v-model="manualForm.title" placeholder="例如：CEO / 开发者" />
             </view>
             <view class="form-item">
               <text class="label">简介</text>
               <textarea class="textarea" v-model="manualForm.bio" placeholder="个人简介..." maxlength="200" />
             </view>
             <button class="submit-btn" :loading="submitting" @click="handleManualSubmit">提交申请</button>
            </view>
        </view>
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
      submitting: false,
      defaultAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
      searchKey: '',
      
      showManualForm: false,
      manualForm: {
          name: '',
          title: '',
          bio: ''
      }
    }
  },
  computed: {
      filteredGuests() {
          if (!this.searchKey) return this.guests
          return this.guests.filter(g => g.name.includes(this.searchKey))
      }
  },
  onLoad() {
    this.fetchGuests()
  },
  methods: {
    goBack() {
        uni.navigateBack()
    },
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
      
      this.submitting = true
      try {
          const userCenter = uniCloud.importObject('user-center')
          // Submit application with guest_id
          const res = await userCenter.submitGuestApplication({
              guest_id: this.selectedId
          })
          
          if (res.code === 0) {
              uni.showToast({ title: '提交成功，请等待审核', icon: 'success' })
              setTimeout(() => {
                  uni.navigateBack()
              }, 1500)
          } else {
              uni.showToast({ title: res.message || '提交失败', icon: 'none' })
          }
      } catch (e) {
          uni.showToast({ title: '系统异常', icon: 'none' })
      } finally {
          this.submitting = false
      }
    },
    async handleManualSubmit() {
        if (!this.manualForm.name) return uni.showToast({ title: '请输入姓名', icon: 'none' })
        if (!this.manualForm.title) return uni.showToast({ title: '请输入头衔', icon: 'none' })
        
        this.submitting = true
        try {
            const userCenter = uniCloud.importObject('user-center')
            const res = await userCenter.submitGuestApplication(this.manualForm)
            if (res.code === 0) {
                uni.showToast({ title: '提交成功，请等待审核', icon: 'success' })
                setTimeout(() => {
                    uni.navigateBack()
                }, 1500)
            } else {
                uni.showToast({ title: res.message || '提交失败', icon: 'none' })
            }
        } catch(e) {
             uni.showToast({ title: '系统异常', icon: 'none' })
        } finally {
            this.submitting = false
        }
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

.nav-bar {
  padding: calc(var(--status-bar-height) + 20rpx) 30rpx 20rpx;
  display: flex;
  align-items: center;
  background: #050505;
  position: sticky;
  top: 0;
  z-index: 100;
}
.back-btn { width: 60rpx; height: 60rpx; display: flex; align-items: center; justify-content: center; }
.back-icon { color: #fff; font-size: 40rpx; }
.nav-title { color: #fff; font-size: 32rpx; font-weight: 600; margin-left: 10rpx; }

.header-section { padding: 40rpx; }
.header-title { font-size: 40rpx; font-weight: 800; color: var(--brand-color); display: block; margin-bottom: 10rpx; }
.header-desc { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }

.search-bar { padding: 0 40rpx 30rpx; }
.search-input { background: rgba(255, 255, 255, 0.05); height: 80rpx; border-radius: 16rpx; padding: 0 30rpx; color: #fff; font-size: 28rpx; }

.list-area { flex: 1; padding: 0 40rpx; }

.guest-item {
  display: flex; align-items: center; padding: 30rpx; background: rgba(255, 255, 255, 0.05);
  border-radius: 24rpx; margin-bottom: 24rpx; border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.2s;
}
.guest-item.selected { background: rgba(108, 93, 211, 0.1); border-color: #6C5DD3; }

.avatar { width: 100rpx; height: 100rpx; border-radius: 50rpx; margin-right: 24rpx; background: #000; }
.info { flex: 1; }
.name { font-size: 30rpx; font-weight: 700; display: block; margin-bottom: 8rpx; }
.title-text { font-size: 24rpx; color: rgba(255, 255, 255, 0.6); }

.radio { width: 44rpx; height: 44rpx; border: 2rpx solid rgba(255, 255, 255, 0.2); border-radius: 22rpx; display: flex; align-items: center; justify-content: center; }
.guest-item.selected .radio { background: #6C5DD3; border-color: #6C5DD3; }
.check-mark { color: #fff; font-size: 24rpx; }

.footer { 
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 30rpx 40rpx calc(40rpx + env(safe-area-inset-bottom)); 
  background: #050505; 
  border-top: 1px solid rgba(255, 255, 255, 0.05); 
  z-index: 10; 
}
.claim-btn { background: var(--brand-color); color: #000; border-radius: 50rpx; height: 96rpx; font-weight: 700; font-size: 30rpx; display: flex; align-items: center; justify-content: center; }
.claim-btn[disabled] { opacity: 0.5; background: #333; color: rgba(255, 255, 255, 0.3); }

.list-area { 
    flex: 1; 
    padding: 0 40rpx; 
    padding-bottom: 220rpx; /* Prevent footer overlap */
}
.manual-text, .manual-link { color: rgba(255, 255, 255, 0.5); font-size: 24rpx; text-decoration: underline; }

.empty { text-align: center; padding-top: 100rpx; color: rgba(255, 255, 255, 0.4); font-size: 26rpx; display: flex; flex-direction: column; gap: 30rpx; }
.manual-apply-entry { display: inline-block; padding: 20rpx; }

/* Manual Modal */
.modal-page { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: #050505; z-index: 200; display: flex; flex-direction: column; animation: slideUp 0.3s ease; }

.modal-nav { padding: calc(var(--status-bar-height) + 20rpx) 30rpx 20rpx; display: flex; align-items: center; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }

.form-scroll { flex: 1; padding: 40rpx; }
.form-container { display: flex; flex-direction: column; gap: 40rpx; }
.form-item { display: flex; flex-direction: column; gap: 16rpx; }
.label { font-size: 28rpx; color: rgba(255, 255, 255, 0.8); }
.input { background: rgba(255, 255, 255, 0.05); height: 88rpx; border-radius: 16rpx; padding: 0 24rpx; color: #fff; font-size: 28rpx; }
.textarea { background: rgba(255, 255, 255, 0.05); height: 200rpx; border-radius: 16rpx; padding: 24rpx; color: #fff; width: 100%; box-sizing: border-box; }
.submit-btn { background: var(--brand-color); color: #000; border-radius: 44rpx; font-weight: 700; margin-top: 40rpx; }

@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
</style>
