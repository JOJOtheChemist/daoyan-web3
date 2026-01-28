<template>
	<view class="audit-page">
		<!-- 背景装饰 -->
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
		</view>
		
		<!-- 头部 -->
		<view class="header">
			<view class="back-btn" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<view class="header-title">项目审核</view>
		</view>

		<!-- 状态切换 Tabs -->
		<view class="tabs-wrapper">
			<view 
				v-for="(tab, index) in statusTabs" 
				:key="index"
				class="tab-item"
				:class="{ active: currentStatus === tab.value }"
				@click="switchTab(tab.value)"
			>
				<text class="tab-text">{{ tab.label }}</text>
				<view v-if="currentStatus === tab.value" class="tab-line"></view>
			</view>
		</view>

		<!-- 列表区域 -->
		<scroll-view scroll-y class="list-scroll" @scrolltolower="loadMore">
			<view class="list-content">
				<view v-if="projectList.length === 0" class="empty-state">
					<view class="empty-icon"></view>
					<text class="empty-text">暂无相关项目</text>
				</view>

				<view 
					v-for="item in projectList" 
					:key="item._id" 
					class="audit-card"
					@click="viewDetail(item)"
				>
					<view class="card-header">
						<image :src="item.cover_image" mode="aspectFill" class="project-cover"></image>
						<view class="project-info">
							<text class="project-name">{{ item.name }}</text>
							<text class="project-intro">{{ item.introduction }}</text>
						</view>
						<view class="status-badge" :class="'status-' + item.status">
							{{ getStatusText(item.status) }}
						</view>
					</view>
					
					<view class="card-body">
						<text class="project-desc">{{ item.description }}</text>
						<view class="tag-row" v-if="item.tags && item.tags.length">
							<text v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</text>
						</view>
					</view>

					<view class="card-footer" v-if="item.status === 0">
						<button class="action-btn reject" @click.stop="handleAudit(item, 2)">拒绝</button>
						<button class="action-btn approve" @click.stop="handleAudit(item, 1)">通过</button>
					</view>
				</view>
				
				<view class="load-more-tip" v-if="projectList.length > 0">
					<text>{{ hasMore ? '加载中...' : '没有更多了' }}</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				currentStatus: 0,
				statusTabs: [
					{ label: '待审核', value: 0 },
					{ label: '已通过', value: 1 },
					{ label: '已拒绝', value: 2 }
				],
				projectList: [],
				page: 1,
				pageSize: 10,
				hasMore: true,
				isLoading: false
			}
		},
		onLoad() {
			this.fetchProjects();
		},
		methods: {
			goBack() {
				uni.navigateBack();
			},
			switchTab(status) {
				if (this.currentStatus === status) return;
				this.currentStatus = status;
				this.resetList();
				this.fetchProjects();
			},
			resetList() {
				this.projectList = [];
				this.page = 1;
				this.hasMore = true;
			},
			async fetchProjects() {
				if (this.isLoading || !this.hasMore) return;
				this.isLoading = true;
				
				const db = uniCloud.database();
				try {
					const res = await db.collection('products')
						.where({ status: this.currentStatus })
						.orderBy('created_at', 'desc')
						.skip((this.page - 1) * this.pageSize)
						.limit(this.pageSize)
						.get();
					
					const data = res.result.data || [];
					
					if (data.length < this.pageSize) {
						this.hasMore = false;
					}
					
					this.projectList = [...this.projectList, ...data];
					this.page++;
				} catch (err) {
					console.error('[audit] 获取项目失败:', err);
					uni.showToast({ title: '加载失败', icon: 'none' });
				} finally {
					this.isLoading = false;
				}
			},
			loadMore() {
				this.fetchProjects();
			},
			getStatusText(status) {
				const map = { 0: '待审核', 1: '已通过', 2: '已拒绝' };
				return map[status] || '未知';
			},
			viewDetail(item) {
				uni.navigateTo({
					url: `/pages/product-detail/product-detail?id=${item._id}`
				});
			},
			async handleAudit(item, status) {
				const title = status === 1 ? '确认通过' : '确认拒绝';
				const content = status === 1 ? '通过后该项目将正式在平台公开展示。' : '确定要拒绝该项目的申请吗？';
				
				uni.showModal({
					title,
					content,
					success: async (res) => {
						if (res.confirm) {
							uni.showLoading({ title: '提交中...' });
							try {
								const appMain = uniCloud.importObject('app-main');
								const result = await appMain.auditProduct({ 
									productId: item._id, 
									status: status 
								});
								
								if (result.code === 0) {
									uni.showToast({ title: '操作成功', icon: 'success' });
									// 刷新列表
									this.projectList = this.projectList.filter(p => p._id !== item._id);
								} else {
									uni.showToast({ title: result.message || '操作失败', icon: 'none' });
								}
							} catch (e) {
								console.error('[Audit Error]', e);
								uni.showToast({ title: '操作失败', icon: 'none' });
							} finally {
								uni.hideLoading();
							}
						}
					}
				});
			}
		}
	}
</script>

<style scoped>
	.audit-page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background-color: #050505;
		color: #FFF;
	}

	.fixed-bg {
		position: fixed;
		top: 0; left: 0; right: 0; bottom: 0;
		z-index: 0;
		pointer-events: none;
	}
	
	.bg-orb {
		position: absolute;
		width: 600rpx; height: 600rpx;
		border-radius: 50%;
		filter: blur(150rpx);
		opacity: 0.1;
	}
	
	.bg-orb-1 { background: var(--brand-color); top: 5%; right: -250rpx; }
	.bg-orb-2 { background: #3A41C6; bottom: 10%; left: -300rpx; }
	
	.header {
		position: relative; z-index: 10;
		display: flex; align-items: center;
		padding: 30rpx 32rpx;
		background: rgba(10, 10, 10, 0.9);
		backdrop-filter: blur(30rpx);
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);
	}
	
	.back-btn {
		width: 72rpx; height: 72rpx;
		display: flex; align-items: center; justify-content: center;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 50%;
	}
	
	.back-icon { font-size: 40rpx; color: var(--brand-color); }
	.header-title { flex: 1; text-align: center; font-size: 34rpx; font-weight: 700; color: #FFF; margin-right: 72rpx; }

	/* Tabs 样式 */
	.tabs-wrapper {
		display: flex;
		background: rgba(10, 10, 10, 0.9);
		padding: 0 32rpx;
		z-index: 10;
	}
	
	.tab-item {
		flex: 1;
		height: 90rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		position: relative;
	}
	
	.tab-text {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.5);
		transition: all 0.3s;
	}
	
	.tab-item.active .tab-text {
		color: var(--brand-color);
		font-weight: 700;
	}
	
	.tab-line {
		position: absolute;
		bottom: 0;
		width: 40rpx;
		height: 4rpx;
		background: var(--brand-color);
		border-radius: 2rpx;
		box-shadow: 0 0 10rpx rgba(204, 255, 0, 0.5);
	}

	/* 列表样式 */
	.list-scroll {
		flex: 1;
		padding: 32rpx 0;
	}
	
	.list-content {
		padding: 0 32rpx 60rpx;
	}

	.audit-card {
		background: rgba(255, 255, 255, 0.03);
		border: 1rpx solid rgba(255, 255, 255, 0.05);
		border-radius: 32rpx;
		padding: 24rpx;
		margin-bottom: 30rpx;
		position: relative;
	}

	.card-header {
		display: flex;
		gap: 20rpx;
		margin-bottom: 20rpx;
	}

	.project-cover {
		width: 120rpx;
		height: 120rpx;
		border-radius: 16rpx;
		background: #222;
	}

	.project-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
	}

	.project-name {
		font-size: 30rpx;
		font-weight: 700;
		color: #FFF;
		margin-bottom: 8rpx;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.project-intro {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.4);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.status-badge {
		position: absolute;
		top: 24rpx;
		right: 24rpx;
		font-size: 20rpx;
		padding: 4rpx 12rpx;
		border-radius: 8rpx;
	}

	.status-0 { background: rgba(255, 204, 0, 0.1); color: var(--brand-color); }
	.status-1 { background: rgba(204, 255, 0, 0.1); color: var(--brand-color); }
	.status-2 { background: rgba(255, 77, 77, 0.1); color: #FF4D4D; }

	.card-body {
		margin-bottom: 24rpx;
	}

	.project-desc {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.7);
		line-height: 1.5;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		overflow: hidden;
	}

	.tag-row {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		margin-top: 16rpx;
	}

	.tag {
		font-size: 20rpx;
		padding: 4rpx 16rpx;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 99rpx;
		color: rgba(255, 255, 255, 0.5);
	}

	.card-footer {
		display: flex;
		justify-content: flex-end;
		gap: 20rpx;
		border-top: 1rpx solid rgba(255, 255, 255, 0.05);
		padding-top: 24rpx;
	}

	.action-btn {
		margin: 0;
		height: 64rpx;
		line-height: 64rpx;
		font-size: 26rpx;
		font-weight: 600;
		border-radius: 32rpx;
		padding: 0 40rpx;
	}

	.reject { background: transparent; border: 1rpx solid #FF4D4D; color: #FF4D4D; }
	.approve { background: var(--brand-color); color: #000; }

	.empty-state {
		padding: 100rpx 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.empty-icon { font-size: 80rpx; margin-bottom: 30rpx; opacity: 0.3; }
	.empty-text { font-size: 28rpx; color: rgba(255, 255, 255, 0.3); }

	.load-more-tip {
		text-align: center;
		padding: 30rpx 0;
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.3);
	}
</style>
