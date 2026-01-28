<template>
  <view class="page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="title">嘉宾身份审核</text>
    </view>


    <view class="tab-bar">
      <view v-for="(tab, index) in tabs" :key="index" class="tab-item" :class="{ active: currentTab === index }" @click="switchTab(index)">
        {{ tab }}
      </view>
    </view>

    <view style="height: 1000rpx; overflow-y: scroll; background: #050505; padding: 30rpx 40rpx;">
      <view v-if="loading" style="color: yellow; font-size: 30rpx; text-align: center; padding: 100rpx 0;">加载中...</view>
      
      <view v-else-if="filteredList.length === 0" style="color: rgba(255,255,255,0.3); font-size: 28rpx; text-align: center; padding: 100rpx 0;">
        暂无申请记录
      </view>
      
      <view v-else>
        <view v-for="(item, idx) in filteredList" :key="item._id" style="background: #1a1a1a; padding: 30rpx; margin-bottom: 30rpx; border-radius: 20rpx; border: 1px solid rgba(255,255,255,0.1);">
          <!-- 标题 -->
          <view style="color: var(--brand-color); font-size: 32rpx; font-weight: bold; margin-bottom: 20rpx;">
            申请 #{{ idx + 1 }}
          </view>
          
          <!-- JSON 数据 -->
          <view style="background: #0a0a0a; padding: 20rpx; border-radius: 10rpx; margin-bottom: 30rpx;">
            <text style="color: #fff; font-size: 22rpx; line-height: 1.6; word-break: break-all;">{{ JSON.stringify(item, null, 2) }}</text>
          </view>
          
          <!-- 按钮 -->
          <view v-if="item.status === 0" style="display: flex; gap: 20rpx;">
            <button @click="showRejectModal(item)" style="flex: 1; background: rgba(255,77,79,0.1); color: #FF4D4F; border: 1px solid rgba(255,77,79,0.2); border-radius: 40rpx; font-size: 28rpx; height: 80rpx; line-height: 80rpx;">拒绝</button>
            <button @click="handleAudit(item, 1)" style="flex: 1; background: var(--brand-color); color: #000; border-radius: 40rpx; font-size: 28rpx; font-weight: bold; height: 80rpx; line-height: 80rpx;">同意</button>
          </view>
          
          <view v-else style="color: rgba(255,255,255,0.5); font-size: 24rpx; text-align: center; padding: 20rpx 0;">
            状态：{{ item.status === 1 ? '已通过' : '已驳回' }}
          </view>
        </view>
      </view>
    </view>

    <!-- Reject Modal -->
    <view v-if="showModal" class="modal-mask" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-title">驳回申请</view>
        <textarea v-model="remark" class="modal-textarea" placeholder="请输入驳回原因..." />
        <view class="modal-footer">
            <button class="modal-btn cancel" @click="closeModal">取消</button>
            <button class="modal-btn confirm" @click="confirmReject">确认驳回</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      currentTab: 0,
      tabs: ['待审核', '已通过', '已驳回'],
      applications: [],  // Changed from list to applications
      loading: false,
      defaultAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
      
      showModal: false,
      currentItem: null,
      remark: ''
    }
  },
  computed: {
    filteredList() {
      console.log('[guest-audit] 计算过滤列表, 总数据量:', this.applications.length)
      console.log('[guest-audit] 当前 Tab:', this.currentTab)
      
      const list = this.applications.filter(item => {
        const itemStatus = Number(item.status)
        const match = itemStatus === this.currentTab
        if (match) {
          console.log('[guest-audit] 匹配项:', item._id, '状态:', item.status)
        }
        return match
      })
      
      console.log('[guest-audit] 过滤结果数量:', list.length)
      return list
    },
    // For debug view
    list() {
      return this.applications
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    formatTime(ts) {
        if(!ts) return ''
        const date = new Date(ts)
        return `${date.getMonth()+1}-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
    },
    getStatusLabel(status) {
        return ['待审核', '已通过', '已驳回'][status]
    },
    getStatusClass(status) {
        return ['pending', 'approved', 'rejected'][status]
    },
    switchTab(index) {
      if (this.currentTab === index) return
      this.currentTab = index
      this.loadData()
    },
    async loadData() {
      this.loading = true
      try {
        const userCenter = uniCloud.importObject('user-center')
        const allApplications = []
        // 循环查询所有状态
        for (let s = 0; s <= 2; s++) {
          console.log(`[guest-audit] 正在查询状态 ${s}`)
          const res = await userCenter.getGuestApplications({ status: s })
          if (res.code === 0) {
            console.log(`[guest-audit] 状态 ${s} 获取到 ${res.data.length} 条数据`)
            // Ensure user object exists
            const sanitized = res.data.map(item => {
              item.user = item.user || {}
              return item
            })
            allApplications.push(...sanitized)
          } else {
            console.error(`[guest-audit] 状态 ${s} 查询失败:`, res.message)
          }
        }
        this.applications = [...allApplications] // 强制触发更新
        console.log('[guest-audit] 加载完成, 最终数据:', JSON.stringify(this.applications.slice(0, 2)))
      } catch (e) {
        console.error(e)
        uni.showToast({ title: '加载异常', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    async forceLoad() {
        this.loading = true
        try {
            const userCenter = uniCloud.importObject('user-center')
            console.log('[guest-audit] 强制查询全部数据 (null)')
            const res = await userCenter.getGuestApplications({ status: null })
            console.log('DEBUG FORCE LOAD:', res)
            if (res.code === 0) {
                // Ensure user object exists
                const sanitized = res.data.map(item => {
                    item.user = item.user || {}
                    return item
                })
                this.applications = [...sanitized] // 强制触发更新
                console.log('[guest-audit] 强制加载完成, 样例数据:', JSON.stringify(this.applications.slice(0, 1)))
                uni.showToast({ title: `获取到 ${res.data.length} 条数据`, icon: 'none', duration: 2000 })
            }
        } catch (e) {
            console.error('Debug Error:', e)
            uni.showToast({ title: 'Debug失败: ' + e.message, icon: 'none' })
        } finally {
            this.loading = false
        }
    },
    previewImage(urls, current) {
        uni.previewImage({
            urls,
            current
        })
    },
    showRejectModal(item) {
        this.currentItem = item
        this.remark = ''
        this.showModal = true
    },
    async confirmReject() {
        if (!this.remark) return uni.showToast({ title: '请输入原因', icon: 'none' })
        await this.handleAudit(this.currentItem, 2, this.remark)
        this.closeModal()
    },
    closeModal() {
        this.showModal = false
        this.currentItem = null
    },
    async handleAudit(item, status, remark = '') {
        uni.showLoading({ title: '处理中...' })
        try {
            const userCenter = uniCloud.importObject('user-center')
            const res = await userCenter.auditGuestApplication({
                id: item._id,
                status,
                remark
            })
            if (res.code === 0) {
                uni.showToast({ title: '操作成功' })
                this.loadData()
            } else {
                uni.showToast({ title: res.message || '操作失败', icon: 'none' })
            }
        } catch(e) {
            console.error(e)
            uni.showToast({ title: '操作异常', icon: 'none' })
        } finally {
            uni.hideLoading()
        }
    },
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #050505;
  display: flex;
  flex-direction: column;
}

.header {
  padding: calc(var(--status-bar-height) + 20rpx) 40rpx 20rpx;
  display: flex;
  align-items: center;
  background: rgba(18, 18, 18, 0.8);
  backdrop-filter: blur(20rpx);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn { margin-right: 30rpx; }
.back-icon { color: var(--brand-color); font-size: 40rpx; }
.title { color: #fff; font-size: 32rpx; font-weight: 800; }

.tab-bar {
  display: flex;
  background: #121212;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 30rpx 0;
  color: rgba(255, 255, 255, 0.4);
  font-size: 28rpx;
  position: relative;
}

.tab-item.active {
  color: var(--brand-color);
  font-weight: 700;
}
.tab-item.active::after {
  content: '';
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 40rpx; height: 4rpx; background: var(--brand-color);
}

.list-container { flex: 1; height: 0; padding: 30rpx 40rpx; }

.audit-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 32rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.card-top { display: flex; align-items: center; margin-bottom: 24rpx; }

.user-avatar { width: 80rpx; height: 80rpx; border-radius: 50%; margin-right: 20rpx; }
.user-info { flex: 1; }
.nickname { display: block; color: #fff; font-size: 30rpx; font-weight: 700; }
.title-tag { display: inline-block; background: rgba(204, 255, 0, 0.1); color: var(--brand-color); font-size: 20rpx; padding: 2rpx 12rpx; border-radius: 8rpx; margin-top: 8rpx; }
.claim-tag { font-size: 18rpx; background: #6C5DD3; color: #fff; padding: 2rpx 8rpx; border-radius: 6rpx; margin-left: 10rpx; vertical-align: middle; }
.new-tag { font-size: 18rpx; background: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.6); padding: 2rpx 8rpx; border-radius: 6rpx; margin-left: 10rpx; vertical-align: middle; }

.status-tag { font-size: 22rpx; padding: 4rpx 16rpx; border-radius: 30rpx; }
.status-tag.pending { background: rgba(255, 165, 0, 0.1); color: #FFA500; }
.status-tag.approved { background: rgba(204, 255, 0, 0.1); color: var(--brand-color); }
.status-tag.rejected { background: rgba(255, 77, 79, 0.1); color: #FF4D4F; }

.item-details { margin-top: 16rpx; display: flex; flex-direction: column; gap: 8rpx; }
.detail-label { color: rgba(255, 255, 255, 0.4); font-size: 24rpx; }
.detail-text { color: rgba(255, 255, 255, 0.8); font-size: 26rpx; line-height: 1.4; }

.proof-images { display: flex; gap: 16rpx; margin-top: 8rpx; flex-wrap: wrap; }
.proof-img { width: 140rpx; height: 140rpx; border-radius: 12rpx; background: #000; }

.meta-info { margin-top: 30rpx; padding-top: 20rpx; border-top: 1px dashed rgba(255, 255, 255, 0.1); display: flex; justify-content: space-between; font-size: 22rpx; color: rgba(255, 255, 255, 0.3); }

.audit-remark { margin-top: 20rpx; background: rgba(255, 77, 79, 0.1); color: #FF4D4F; padding: 16rpx; border-radius: 12rpx; font-size: 24rpx; }

.card-footer { display: flex; gap: 20rpx; margin-top: 30rpx; }
.reject-btn { flex: 1; background: rgba(255, 77, 79, 0.1); color: #FF4D4F; border: 1px solid rgba(255, 77, 79, 0.2); border-radius: 40rpx; font-size: 26rpx; }
.approve-btn { flex: 1; background: var(--brand-color); color: #000; border-radius: 40rpx; font-size: 26rpx; font-weight: 700; }

/* Modal */
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal-content { width: 80%; background: #1A1A1A; border-radius: 32rpx; padding: 40rpx; border: 1px solid rgba(255,255,255,0.1); }
.modal-title { color: #fff; font-size: 32rpx; font-weight: 700; margin-bottom: 30rpx; text-align: center; }
.modal-textarea { width: 100%; height: 200rpx; background: rgba(255,255,255,0.05); padding: 20rpx; border-radius: 16rpx; color: #fff; margin-bottom: 30rpx; box-sizing: border-box; }
.modal-footer { display: flex; gap: 20rpx; }
.modal-btn { flex: 1; border-radius: 40rpx; font-size: 28rpx; }
.modal-btn.cancel { background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.6); }
.modal-btn.confirm { background: #FF4D4F; color: #fff; }

.loading-box, .empty-box { padding: 100rpx 0; text-align: center; }
.loading-text, .empty-text { color: rgba(255, 255, 255, 0.2); font-size: 28rpx; }
</style>
