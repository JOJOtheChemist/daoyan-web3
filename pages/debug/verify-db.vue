<template>
	<view class="verify-page">
		<view class="card">
			<view class="title">🔍 数据库状态检查</view>
			<view class="desc">检查所有表的数据状态</view>
			
			<button class="check-btn" @click="checkDatabase" :loading="checking">
				{{ checking ? '检查中...' : '🔍 检查数据库状态' }}
			</button>
			
			<view v-if="dbStatus" class="status-results">
				<view class="status-title">数据库状态：</view>
				<view v-for="(table, name) in dbStatus" :key="name" class="status-item">
					<text class="table-name">{{ name }}</text>
					<text class="table-count" :class="{ empty: table.count === 0 }">
						{{ table.count }} 条记录
					</text>
				</view>
			</view>
			
			<view v-if="partnersDetail && partnersDetail.length > 0" class="partners-detail">
				<view class="detail-title">Partners 详情：</view>
				<view v-for="(partner, index) in partnersDetail" :key="index" class="partner-detail-item">
					<text class="partner-name">{{ partner.name }}</text>
					<text class="partner-logo" :class="{ hasLogo: partner.logo }">
						{{ partner.logo ? '✅ 有 Logo' : '❌ 无 Logo' }}
					</text>
				</view>
			</view>
			
			<button class="back-btn" @click="goBack">返回</button>
		</view>
	</view>
</template>

<script>
const db = uniCloud.database();

export default {
	data() {
		return {
			checking: false,
			dbStatus: null,
			partnersDetail: null
		};
	},
	methods: {
		async checkDatabase() {
			this.checking = true;
			this.dbStatus = null;
			this.partnersDetail = null;
			
			try {
				const collections = ['partners', 'guest_profiles', 'activities', 'products', 'courses'];
				const status = {};
				
				for (const collectionName of collections) {
					const result = await db.collection(collectionName).count();
					status[collectionName] = {
						count: result.total
					};
				}
				
				this.dbStatus = status;
				
				// 获取 partners 详情
				const partnersRes = await db.collection('partners').get();
				this.partnersDetail = partnersRes.data;
				
				console.log('Database Status:', status);
				console.log('Partners Detail:', partnersRes.data);
				
				uni.showToast({
					title: '检查完成',
					icon: 'success'
				});
			} catch (error) {
				console.error('Check failed:', error);
				uni.showModal({
					title: '检查失败',
					content: error.message,
					showCancel: false
				});
			} finally {
				this.checking = false;
			}
		},
		
		goBack() {
			uni.navigateBack();
		}
	}
};
</script>

<style scoped>
.verify-page {
	min-height: 100vh;
	background-color: #050505;
	padding: 40rpx;
}

.card {
	background: #121212;
	border-radius: 40rpx;
	padding: 60rpx;
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.title {
	font-size: 44rpx;
	font-weight: 800;
	color: #FFFFFF;
	margin-bottom: 20rpx;
	text-align: center;
}

.desc {
	font-size: 28rpx;
	color: #999;
	margin-bottom: 60rpx;
	text-align: center;
}

.check-btn {
	background: linear-gradient(to right, #3b82f6, #8b5cf6);
	color: #FFFFFF;
	font-weight: 700;
	border-radius: 99rpx;
	height: 100rpx;
	line-height: 100rpx;
	border: none;
	margin-bottom: 40rpx;
}

.status-results {
	background: rgba(255, 255, 255, 0.02);
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
}

.status-title {
	font-size: 28rpx;
	color: #CCFF00;
	margin-bottom: 20rpx;
	font-weight: 600;
}

.status-item {
	display: flex;
	justify-content: space-between;
	padding: 20rpx 0;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.table-name {
	font-size: 26rpx;
	color: #BBB;
}

.table-count {
	font-size: 26rpx;
	color: #4ade80;
	font-weight: 600;
}

.table-count.empty {
	color: #ef4444;
}

.partners-detail {
	background: rgba(255, 255, 255, 0.02);
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
}

.detail-title {
	font-size: 28rpx;
	color: #CCFF00;
	margin-bottom: 20rpx;
	font-weight: 600;
}

.partner-detail-item {
	display: flex;
	justify-content: space-between;
	padding: 20rpx 0;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.partner-name {
	font-size: 26rpx;
	color: #BBB;
}

.partner-logo {
	font-size: 24rpx;
	color: #ef4444;
}

.partner-logo.hasLogo {
	color: #4ade80;
}

.back-btn {
	background: rgba(255, 255, 255, 0.1);
	color: #F1F1F1;
	border: 1px solid rgba(255, 255, 255, 0.2);
	border-radius: 99rpx;
	height: 100rpx;
	line-height: 100rpx;
}
</style>
