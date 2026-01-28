<template>
  <view class="page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="title">提现审核</text>
      <view class="debug-trigger" @click="forceLoadAll">
        <text class="debug-text">强制加载全部</text>
      </view>
    </view>

    <view class="tab-bar">
      <view v-for="(tab, index) in tabs" :key="index" class="tab-item" :class="{ active: currentTab === index }" @click="switchTab(index)">
        {{ tab }}
      </view>
    </view>

    <scroll-view class="list-container" scroll-y>
      <view v-if="loading" class="loading-box">
        <text class="loading-text">加载中...</text>
      </view>
      
      <view v-else-if="filteredList.length === 0" class="empty-box">
        <text class="empty-text">暂无{{ tabs[currentTab] }}提现记录</text>
      </view>
      <view v-else class="list">
        <view v-for="item in filteredList" :key="item._id" class="audit-card">
          <view class="card-top">
            <image :src="(item.user && item.user.avatar) || defaultAvatar" class="user-avatar" mode="aspectFill" />
            <view class="user-info">
              <text class="nickname">{{ (item.user && item.user.nickname) || '未知用户' }}</text>
              <text class="apply-time">{{ formatTime(item.request_date) }} 提交</text>
            </view>
            <view class="status-tag" :class="statusClasses[Number(item.status)]">{{ statusLabels[Number(item.status)] }}</view>
          </view>
          
          <view class="card-body">
            <view class="info-row">
              <text class="section-label">提现金额：</text>
              <text class="amount-text">¥{{ item.amount }}</text>
            </view>
            
            <view class="info-row">
              <text class="section-label">当前余额：</text>
              <text class="info-text">¥{{ item.current_balance }}</text>
            </view>

            <view v-if="item.payment_qrcode" class="info-row">
              <text class="section-label">收款码：</text>
              <image 
                :src="item.payment_qrcode" 
                class="qrcode-preview" 
                mode="aspectFit" 
                @click="previewImage(item.payment_qrcode)"
              />
            </view>
            
            <view v-if="item.status === 1" class="audit-info">
                <text class="info-item">审核时间：{{ formatTime(item.audit_date) }}</text>
            </view>
            <view v-if="item.status === 2" class="audit-info">
                <text class="info-item">驳回原因：{{ item.audit_remark || '无' }}</text>
            </view>
          </view>

          <view v-if="item.status === 0" class="card-footer">
            <button class="reject-btn" @click="showRejectDialog(item)">驳回</button>
            <button class="approve-btn" @click="showApproveDialog(item)">通过</button>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 审核弹窗 -->
    <view v-if="showModal" class="modal-mask" @click="closeModal">
      <view class="modal-content" @click.stop="stopEvent">
        <view class="modal-title">{{ modalTitle }}</view>
        
        <view v-if="modalType === 'approve'" class="modal-body">
          <text class="modal-label">确认通过该提现申请？</text>
          <view class="withdraw-summary">
            <text class="summary-item">金额：¥{{ currentItem && currentItem.amount }}</text>
            <text class="summary-item">用户：{{ currentItem && currentItem.user && currentItem.user.nickname }}</text>
          </view>
          <text class="modal-tip">审核通过后，请及时完成线下转账。</text>
        </view>
        
        <view v-else class="modal-body">
          <text class="modal-label">驳回原因：</text>
          <textarea v-model="auditRemark" class="remark-textarea" placeholder="请输入驳回原因..." />
        </view>

        <view class="modal-footer">
          <button class="modal-cancel" @click="closeModal">取消</button>
          <button class="modal-confirm" :loading="submitting" @click="handleAudit">确定</button>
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
      applications: [],
      loading: false,
      defaultAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest',
      statusClasses: ['pending', 'approved', 'rejected'],
      statusLabels: ['待审核', '已通过', '已驳回'],
      
      // Modal
      showModal: false,
      modalType: 'approve',
      modalTitle: '',
      currentItem: null,
      auditRemark: '',
      submitting: false
    }
  },
  computed: {
    filteredList() {
      console.log('[withdraw-audit] 计算过滤列表, 总数据量:', this.applications.length)
      console.log('[withdraw-audit] 当前 Tab:', this.currentTab)
      
      const list = this.applications.filter(item => {
        // 强制转数字进行比较
        const itemStatus = (item.status === undefined || item.status === null) ? -999 : Number(item.status)
        const match = itemStatus === this.currentTab
        if (match) {
          console.log('[withdraw-audit] 匹配项:', item._id, '状态:', item.status)
        }
        return match
      })
      
      console.log('[withdraw-audit] 过滤结果数量:', list.length)
      return list
    }
  },
  mounted() {
    this.loadApplications()
  },
  methods: {
    async loadApplications() {
      this.loading = true
      try {
        const withdrawService = uniCloud.importObject('withdraw')
        const allApplications = []
        // 循环查询所有状态，确保数据加载完整
        for (let s = 0; s <= 2; s++) {
          console.log(`[withdraw-audit] 正在查询状态 ${s}`)
          const res = await withdrawService.getWithdrawRequests({ status: s })
          if (res.code === 0) {
            console.log(`[withdraw-audit] 状态 ${s} 获取到 ${res.data.length} 条数据`)
            allApplications.push(...res.data)
          } else {
            console.error(`[withdraw-audit] 状态 ${s} 查询失败:`, res.message)
          }
        }
        this.applications = [...allApplications] // 强制触发更新
        console.log('[withdraw-audit] 加载完成, 最终数据:', JSON.stringify(this.applications.slice(0, 2)))
      } catch (e) {
        console.error('[withdraw-audit] 加载数据失败:', e)
        uni.showToast({ title: '加载失败: ' + e.message, icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    switchTab(index) {
      this.currentTab = index
    },
    async forceLoadAll() {
      this.loading = true
      try {
        const withdrawService = uniCloud.importObject('withdraw')
        console.log('[withdraw-audit] 强制查询全部数据 (-1)')
        const res = await withdrawService.getWithdrawRequests({ status: -1 })
        if (res.code === 0) {
          this.applications = [...res.data]
          console.log('[withdraw-audit] 强制加载完成, 样例数据:', JSON.stringify(this.applications.slice(0, 1)))
          uni.showToast({ title: `获取到 ${res.data.length} 条数据`, icon: 'none' })
        } else {
          uni.showToast({ title: res.message, icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: e.message, icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    goBack() {
      uni.navigateBack()
    },
    formatTime(timestamp, onlyDay = false) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      if (onlyDay) return dateStr
      return `${dateStr} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    },
    getStatusLabel(status) {
      return ['待审核', '已通过', '已驳回'][status]
    },
    getStatusClass(status) {
      return ['pending', 'approved', 'rejected'][status]
    },
    showApproveDialog(item) {
      this.currentItem = item
      this.modalType = 'approve'
      this.modalTitle = '通过审核'
      this.showModal = true
    },
    showRejectDialog(item) {
      this.currentItem = item
      this.modalType = 'reject'
      this.modalTitle = '驳回申请'
      this.auditRemark = ''
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
      this.currentItem = null
    },
    async handleAudit() {
      if (this.modalType === 'reject' && !this.auditRemark) {
        uni.showToast({ title: '请输入驳回原因', icon: 'none' })
        return
      }

      this.submitting = true
      try {
        const withdrawService = uniCloud.importObject('withdraw')
        const status = this.modalType === 'approve' ? 1 : 2
        const res = await withdrawService.auditWithdraw({
          id: this.currentItem._id,
          status,
          remark: this.auditRemark
        })

        if (res.code === 0) {
          uni.showToast({ title: '处理成功', icon: 'success' })
          this.closeModal()
          this.loadApplications()
        } else {
          uni.showToast({ title: res.message || '处理失败', icon: 'none' })
        }
      } catch (e) {
        console.error('[withdraw-audit] 审核操作失败:', e)
        uni.showToast({ title: '操作失败', icon: 'none' })
      } finally {
        this.submitting = false
      }
    },
    previewImage(url) {
      uni.previewImage({
        urls: [url]
      })
    },
    handleTabClick(index) {
      this.currentTab = index
    },
    stopEvent() {
      // 用于阻止点击穿透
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
  padding: calc(var(--status-bar-height) + 160rpx) 40rpx 50rpx;
  display: flex;
  align-items: center;
  background: rgba(18, 18, 18, 0.8);
  backdrop-filter: blur(20rpx);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  color: var(--brand-color);
  font-size: 40rpx;
}

.title {
  flex: 1;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: 800;
}

.debug-trigger {
  padding: 10rpx 20rpx;
}

.debug-text {
  color: var(--brand-color);
  font-size: 22rpx;
  border-bottom: 1px dashed var(--brand-color);
}

.tab-bar {
  display: flex;
  background: #121212;
  padding: 0 40rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  margin-top: 80rpx;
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
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background: var(--brand-color);
  border-radius: 4rpx;
}

.list-container {
  flex: 1;
  height: 0;
  padding: 30rpx 40rpx;
}

.audit-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 32rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.card-top {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
}

.user-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  margin-right: 20rpx;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.nickname {
  color: #fff;
  font-size: 28rpx;
  font-weight: 700;
}

.apply-time {
  color: rgba(255, 255, 255, 0.3);
  font-size: 22rpx;
  margin-top: 4rpx;
}

.status-tag {
  font-size: 20rpx;
  padding: 4rpx 16rpx;
  border-radius: 30rpx;
}

.status-tag.pending { background: rgba(255, 165, 0, 0.1); color: #FFA500; }
.status-tag.approved { background: rgba(204, 255, 0, 0.1); color: var(--brand-color); }
.status-tag.rejected { background: rgba(255, 77, 79, 0.1); color: #FF4D4F; }

.info-row {
  margin-bottom: 16rpx;
}

.section-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 8rpx;
  display: block;
}

.info-text {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.amount-text {
  font-size: 32rpx;
  color: var(--brand-color);
  font-weight: 700;
}

.qrcode-preview {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  margin-top: 10rpx;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.audit-info {
    margin-top: 20rpx;
    padding-top: 20rpx;
    border-top: 1px dashed rgba(255, 255, 255, 0.1);
}

.info-item {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.6);
}

.card-footer {
  display: flex;
  gap: 20rpx;
  margin-top: 30rpx;
  padding-top: 30rpx;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.reject-btn {
  flex: 1;
  background: rgba(255, 77, 79, 0.1);
  color: #FF4D4F;
  border: 1px solid rgba(255, 77, 79, 0.2);
  border-radius: 40rpx;
  font-size: 26rpx;
}

.approve-btn {
  flex: 1;
  background: var(--brand-color);
  color: #000;
  border-radius: 40rpx;
  font-size: 26rpx;
  font-weight: 700;
}

/* Modal */
.modal-mask {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.modal-content {
  width: 100%;
  background: #1A1A1A;
  border-radius: 40rpx;
  padding: 40rpx;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-title {
  font-size: 32rpx;
  color: #fff;
  font-weight: 800;
  margin-bottom: 40rpx;
  text-align: center;
}

.modal-label {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 20rpx;
  display: block;
}

.withdraw-summary {
  background: rgba(255, 255, 255, 0.05);
  padding: 24rpx;
  border-radius: 20rpx;
  margin-top: 20rpx;
}

.summary-item {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
  display: block;
  margin-bottom: 12rpx;
}

.summary-item:last-child {
  margin-bottom: 0;
}

.modal-tip {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.3);
  margin-top: 20rpx;
  display: block;
}

.remark-textarea {
  width: 100%;
  height: 200rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20rpx;
  padding: 24rpx;
  color: #fff;
  font-size: 28rpx;
  box-sizing: border-box;
}

.modal-footer {
  display: flex;
  gap: 20rpx;
  margin-top: 40rpx;
}

.modal-cancel { flex: 1; background: rgba(255, 255, 255, 0.05); color: rgba(255, 255, 255, 0.6); border-radius: 40rpx; font-size: 28rpx; }
.modal-confirm { flex: 1; background: #F9C830; color: #000; border-radius: 40rpx; font-size: 28rpx; font-weight: 700; }

.empty-box, .loading-box { padding: 150rpx 40rpx; text-align: center; }
.empty-text, .loading-text { color: rgba(255, 255, 255, 0.4); font-size: 30rpx; line-height: 1.6; display: block; margin-bottom: 40rpx; }

.login-btn {
  background: #F9C830;
  color: #000;
  font-size: 28rpx;
  font-weight: 700;
  width: 240rpx;
  border-radius: 40rpx;
}

.tip-box {
  background: rgba(204, 255, 0, 0.05);
  padding: 30rpx;
  border-radius: 20rpx;
  border: 1px solid rgba(204, 255, 0, 0.1);
}

.tip-text {
  color: #F9C830;
  font-size: 24rpx;
}
</style>
