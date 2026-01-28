<template>
  <view class="page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="title">城市主理人审核</text>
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
        <text class="empty-text">暂无申请记录</text>
      </view>
      <view v-else class="list">
        <view v-for="item in filteredList" :key="item._id" class="audit-card">
          <view class="card-top">
            <image :src="item.user && item.user.avatar ? item.user.avatar : defaultAvatar" class="user-avatar" mode="aspectFill" />
            <view class="user-info">
              <text class="nickname">{{ (item.user && item.user.nickname) || '未命名用户' }}</text>
              <text class="apply-time">{{ formatTime(item.created_at) }} 提交</text>
            </view>
            <view class="status-tag" :class="{ pending: item.status === 0, approved: item.status === 1, rejected: item.status === 2 }">{{ getStatusLabel(item.status) }}</view>
          </view>
          
          <view class="card-body">
            <!-- User Roles Display -->
            <view class="info-group">
                <text class="info-label">当前身份：</text>
                <view style="flex: 1; display: flex; flex-wrap: wrap; gap: 10rpx;">
                    <view v-if="item.user && item.user.type && item.user.type.length" 
                          v-for="(role, rIdx) in item.user.type" 
                          :key="rIdx" 
                          style="background: #333; color: #fff; padding: 4rpx 12rpx; border-radius: 8rpx; font-size: 22rpx;">
                        {{ role }}
                    </view>
                    <text v-else class="info-value">暂无身份信息</text>
                </view>
            </view>

            <view class="info-group" v-if="item.status === 0">
                <text class="info-label" style="color: var(--brand-color);">通过后身份：</text>
                <view style="flex: 1; display: flex; flex-wrap: wrap; gap: 10rpx;">
                    <view v-for="(role, rIdx) in getPredictedRoles(item.user)" 
                          :key="rIdx" 
                          style="background: rgba(204, 255, 0, 0.2); color: var(--brand-color); padding: 4rpx 12rpx; border-radius: 8rpx; font-size: 22rpx; border: 1px solid rgba(204, 255, 0, 0.3);">
                        {{ role }}
                    </view>
                </view>
            </view>

            <!-- City Partner Specific Fields -->
            <view class="info-group">
                <text class="info-label">姓名：</text>
                <text class="info-value">{{ item.contact_name }}</text>
            </view>
            
            <view class="info-group">
                <text class="info-label">联系方式：</text>
                <text class="info-value copyable" @click="copyText(item.contact_info)">{{ item.contact_info }} (点击复制)</text>
            </view>

            <view class="info-group">
                <text class="info-label">所在城市：</text>
                <text class="info-value">{{ item.city }}</text>
            </view>

            <view class="info-group block">
                <text class="info-label">核心资源：</text>
                <text class="info-value block-content">{{ item.resources }}</text>
            </view>
            
            <view class="info-group block" v-if="item.plan">
                <text class="info-label">运营计划：</text>
                <text class="info-value block-content">{{ item.plan }}</text>
            </view>
            
            <!-- Images -->
            <view class="info-group block" v-if="item.images && item.images.length > 0">
                 <text class="info-label">相关证明：</text>
                 <view class="img-grid">
                     <image v-for="(img, idx) in item.images" :key="idx" :src="img" class="grid-img" mode="aspectFill" @click="previewImage(item.images, idx)" />
                 </view>
            </view>
            
            <view v-if="item.status === 2" class="audit-info">
                <text class="info-item">驳回原因：{{ item.audit_remark || '无' }}</text>
            </view>

            <!-- 调试信息 -->
            <view class="debug-info">
                <text class="debug-title" @click="toggleDebug(item)">📋 用户数据调试信息 (点击展开/收起)</text>
                <text v-if="item.showDebug" class="debug-content" user-select>{{ JSON.stringify(item.user, null, 2) }}</text>
            </view>
          </view>

          <view v-if="item.status === 0" class="card-footer">
            <button class="reject-btn" @click="showRejectDialog(item)">驳回</button>
            <button class="approve-btn" @click="showApproveDialog(item)">通过 (添加共建者身份)</button>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 审核弹窗 -->
    <view v-if="showModal" class="modal-mask" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-title">{{ modalTitle }}</view>
        
        <view v-if="modalType === 'approve'" class="modal-body">
            <text class="modal-tip">确认通过将直接给用户添加【co_builder】共建者身份。</text>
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
      return this.applications.filter(item => item.status === this.currentTab)
    }
  },
  mounted() {
    this.loadApplications()
  },
  methods: {
    async loadApplications() {
      this.loading = true
      try {
        const coCreation = uniCloud.importObject('co-creation')
        // 加载所有状态的申请，前端进行过滤
        const allApplications = []
        for (let status = 0; status <= 2; status++) {
          const res = await coCreation.getCityPartnerApplications({ status })
          if (res.code === 0) {
            allApplications.push(...res.data)
          } else {
            console.error(`status=${status} 查询失败:`, res.message)
          }
        }
        this.applications = allApplications
      } catch (e) {
        console.error('加载数据失败:', e)
        uni.showToast({ title: '加载失败: ' + e.message, icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    switchTab(index) {
      this.currentTab = index
    },
    goBack() {
      uni.navigateBack()
    },
    formatTime(timestamp) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    },
    getStatusLabel(status) {
      return ['待审核', '已通过', '已驳回'][status]
    },
    previewImage(urls, index) {
      uni.previewImage({
        urls: urls,
        current: index
      })
    },
    copyText(content) {
        uni.setClipboardData({
            data: content,
            success: () => uni.showToast({ title: '已复制' })
        })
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
        const coCreation = uniCloud.importObject('co-creation')
        const status = this.modalType === 'approve' ? 1 : 2
        const res = await coCreation.auditCityPartnerApplication({
          id: this.currentItem._id,
          status,
          remark: this.auditRemark
        })

        if (res.code === 0) {
          uni.showToast({ title: '处理成功', icon: 'success' })
          this.closeModal()
          this.loadApplications()
        } else {
          uni.showModal({
            title: '审核失败',
            content: res.message || '未知错误',
            showCancel: false
          })
        }
      } catch (e) {
        console.error('审核操作失败:', e)
        uni.showModal({
            title: '操作异常',
            content: e.message,
            showCancel: false
        })
      } finally {
        this.submitting = false
      }
    },
    toggleDebug(item) {
        this.$set(item, 'showDebug', !item.showDebug)
    },
    getPredictedRoles(user) {
        if (!user) return []
        let roles = user.type || []
        if (typeof roles === 'string') roles = [roles]
        if (!Array.isArray(roles)) roles = []
        
        // Flatten
        roles = roles.reduce((acc, val) => acc.concat(val), [])
        
        // Add
        roles.push('co_builder')
        roles.push('user')
        
        // Unique
        return [...new Set(roles)]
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
  margin-right: 64rpx;
}

.tab-bar {
  display: flex;
  background: #121212;
  padding: 0 40rpx;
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
  padding-bottom: 20rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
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

/* Info Groups */
.info-group {
    display: flex;
    margin-bottom: 16rpx;
    align-items: flex-start;
}

.info-group.block {
    flex-direction: column;
    gap: 8rpx;
}

.info-label {
    min-width: 140rpx;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.4);
}

.info-value {
    flex: 1;
    font-size: 26rpx;
    color: #fff;
    line-height: 1.5;
}

.info-value.copyable {
    text-decoration: underline;
    color: var(--brand-color);
}

.block-content {
    background: rgba(0, 0, 0, 0.2);
    padding: 16rpx;
    border-radius: 12rpx;
    width: 100%;
    box-sizing: border-box;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.8);
}

.ai-content {
    background: rgba(204, 255, 0, 0.05);
    border: 1px dashed rgba(204, 255, 0, 0.2);
    color: #E0E0E0;
}

.img-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    margin-top: 10rpx;
}

.grid-img {
    width: 140rpx;
    height: 140rpx;
    border-radius: 12rpx;
    background: #000;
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

.debug-info {
  margin-top: 20rpx;
  padding: 20rpx;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12rpx;
  border: 1px dashed rgba(255, 255, 255, 0.2);
}

.debug-title {
  color: #F9C830;
  font-size: 24rpx;
  display: block;
  margin-bottom: 10rpx;
}

.debug-content {
  color: rgba(255, 255, 255, 0.5);
  font-size: 20rpx;
  font-family: monospace;
  white-space: pre-wrap;
  word-break: break-all;
  display: block;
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
  flex: 2;
  background: #F9C830;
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

.modal-tip {
  font-size: 26rpx;
  color: #F9C830;
  margin-top: 0;
  display: block;
  text-align: center;
  margin-bottom: 20rpx;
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

.empty-box, .loading-box { padding: 100rpx 0; text-align: center; }
.empty-text, .loading-text { color: rgba(255, 255, 255, 0.2); font-size: 28rpx; }
</style>
