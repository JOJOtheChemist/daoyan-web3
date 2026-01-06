<template>
  <view class="request-tab">
    <RequestList 
      :requestList="requestList" 
      @ignore="handleIgnoreRequest" 
      @approve="handleApproveRequest"
    />
  </view>
</template>

<script>
import RequestList from './RequestList.vue'
import { 
  approveBpRequest,
  rejectBpRequest,
  declineBpRequest,
  viewBpDocument,
  loadPendingBpRequests,
  loadMyBpRequests
} from '@/composables/useBpRequest.js'

export default {
  name: 'ProfileRequestTab',
  components: {
    RequestList
  },
  data() {
    return {
      requestList: []
    }
  },
  mounted() {
    this.loadBpRequests()
  },
  methods: {
    async loadBpRequests() {
      try {
        // 并行加载：别人申请我的(pending) + 我申请别人的(history)
        const [pendingRequests, myRequests] = await Promise.all([
          loadPendingBpRequests(),
          loadMyBpRequests()
        ])
        
        // 合并列表
        this.requestList = [...pendingRequests, ...myRequests]
        // 通知父组件更新 badge
        this.emitBadgeUpdate()
      } catch (error) {
        console.error('[ProfileRequestTab] 加载BP请求失败:', error)
      }
    },
    emitBadgeUpdate() {
      const unreadCount = this.requestList.filter(r => !r.isRead).length
      this.$emit('badge-update', unreadCount)
    },
    async handleIgnoreRequest(index) {
      const request = this.requestList[index]
      if (!request) return

      // 如果是查看BP的请求（我申请别人的）
      if (request.type === 'bp_view') {
        // 如果是已批准的请求，调用婉拒接口
        if (request.status === 1 && request.isViewAction) {
          try {
            const result = await declineBpRequest(request.requestId)
            if (result.success) {
              this.requestList.splice(index, 1)
              this.emitBadgeUpdate()
            }
          } catch (e) {
            console.error('婉拒失败', e)
          }
        } else {
          // 其他状态直接从列表移除
          this.requestList.splice(index, 1)
          this.emitBadgeUpdate()
        }
        return
      }

      // 如果是已处理的别人申请我的请求，直接移除
      if (request.status !== 0) {
        this.requestList.splice(index, 1)
        this.emitBadgeUpdate()
        return
      }

      // 如果是待处理的别人申请我的请求，忽略 = 拒绝
      uni.showModal({
        title: '拒绝申请',
        content: '确定要拒绝对方的申请吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              const result = await rejectBpRequest(request.requestId)
              if (result.success) {
                this.requestList.splice(index, 1)
                this.emitBadgeUpdate()
              }
            } catch (e) {
              console.error('拒绝失败', e)
            }
          }
        }
      })
    },
    async handleApproveRequest(index) {
      const request = this.requestList[index]
      if (!request || !request.requestId) {
        uni.showToast({ title: '请求信息无效', icon: 'none' })
        return
      }

      // 如果是查看BP的请求（我申请查看别人的）
      if (request.type === 'bp_view') {
        if (request.isViewAction) {
           // 调用查看逻辑
           await viewBpDocument(request.projectId)
           // 查看后立即从列表移除，标记为已读
           this.requestList.splice(index, 1)
           this.emitBadgeUpdate()
        }
        return
      }

      try {
        const userCenter = uniCloud.importObject('user-center')
        const res = await userCenter.handleBpRequest({
          request_id: request.requestId,
          action: 'approve'
        })

        if (res.code === 0) {
          uni.showToast({ title: '已批准访问请求', icon: 'success' })
          this.requestList.splice(index, 1)
          this.emitBadgeUpdate()
        } else {
          uni.showToast({ title: res.message || '操作失败', icon: 'none' })
        }
      } catch (error) {
        console.error('[ProfileRequestTab] 批准请求失败:', error)
        uni.showToast({ title: '操作失败，请重试', icon: 'none' })
      }
    }
  }
}
</script>

<style scoped>
.request-tab {
  padding-bottom: 40rpx;
}
</style>
