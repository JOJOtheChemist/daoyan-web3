<template>
	<view class="page-container">
		<!-- Custom Navigation Bar -->
		<view class="nav-bar">
			<view class="back-btn" @tap="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">已有 {{ participants.length }} 位参与者</text>
		</view>

		<view class="content">
			<ecosystem-guest-list :guests="participants" :loading="loading" />
			
			<view v-if="participants.length === 0 && !loading" class="empty-state">
				<text class="empty-text">暂无参与者</text>
			</view>
		</view>
	</view>
</template>

<script>
import EcosystemGuestList from '@/components/ecosystem/ecosystem-guest-list.vue'

export default {
	components: {
		'ecosystem-guest-list': EcosystemGuestList
	},
	data() {
		return {
			activityId: '',
			participants: [],
			loading: true
		};
	},
	onLoad(options) {
		if (options.id) {
			this.activityId = options.id;
			this.fetchParticipants();
		} else {
			uni.showToast({ title: '参数错误', icon: 'none' });
			setTimeout(() => uni.navigateBack(), 1500);
		}
	},
	methods: {
		async fetchParticipants() {
			this.loading = true;
			try {
				const appMain = uniCloud.importObject('app-main');
				const res = await appMain.getActivityParticipants({ id: this.activityId });
				if (res.code === 0) {
					this.participants = res.data.list;
				} else {
					uni.showToast({ title: res.message || '加载失败', icon: 'none' });
				}
			} catch (e) {
				console.error('Fetch participants error:', e);
				uni.showToast({ title: '网络错误', icon: 'none' });
			} finally {
				this.loading = false;
			}
		},
		goBack() {
			uni.navigateBack();
		}
	}
}
</script>

<style>
page {
	background-color: #050505;
}
</style>

<style scoped>
.page-container {
	min-height: 100vh;
	color: #F1F1F1;
}

.nav-bar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	height: 100rpx;
	padding-top: calc(var(--status-bar-height) + 12rpx);
	display: flex;
	align-items: center;
	background: rgba(5, 5, 5, 0.9);
	backdrop-filter: blur(20px);
	z-index: 100;
	padding-left: 32rpx;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.back-btn {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.back-icon {
	color: #F1F1F1;
	font-size: 40rpx;
}

.nav-title {
	font-size: 32rpx;
	font-weight: 800;
	margin-left: 20rpx;
	letter-spacing: 0.05em;
}

.content {
	padding-top: calc(112rpx + var(--status-bar-height));
}

.empty-state {
	padding-top: 200rpx;
	text-align: center;
}

.empty-text {
	color: #666;
	font-size: 28rpx;
}
</style>
