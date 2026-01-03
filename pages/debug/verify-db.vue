<template>
	<view class="verify-page">
		<view class="card">
			<view class="title">🔍 数据库状态检查</view>
			<view class="desc">检查所有表的数据状态</view>
			
			<button class="check-btn" @click="checkDatabase" :loading="checking">
				{{ checking ? '检查中...' : '🔍 检查数据库状态' }}
			</button>
			
			<button class="check-btn" @click="testGuestProfile" style="margin-top: 10px; background: #6C5DD3;">
				🔍 测试 getGuestProfile 云函数
			</button>
			
			<view v-if="testResult" class="status-results">
				<view class="status-title">云函数测试结果：</view>
				<text style="color: #fff; font-size: 12px; white-space: pre-wrap;">{{ testResult }}</text>
			</view>
			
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
			
			<view v-if="dynamicsDetail && dynamicsDetail.length > 0" class="partners-detail">
				<view class="detail-title">Dynamics 详情 (Top 5)：</view>
				<view v-for="(item, index) in dynamicsDetail" :key="index" class="partner-detail-item" style="flex-direction: column; align-items: flex-start;">
					<text class="partner-name">ID: {{ item._id }}</text>
					<text class="partner-name">Content: {{ item.content ? item.content.substring(0, 20) + '...' : 'No Content' }}</text>
					<text class="partner-name">Created At: {{ item.created_at || 'MISSING' }} (Type: {{ typeof item.created_at }})</text>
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
			partnersDetail: null,
			dbStatus: null,
			partnersDetail: null,
			dynamicsDetail: null,
			testResult: null
		};
	},
	methods: {
		async checkDatabase() {
			this.checking = true;
			this.dbStatus = null;
			this.partnersDetail = null;
			
			try {
				const collections = ['partners', 'guest_profiles', 'activities', 'products', 'courses', 'dynamics'];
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

				// 获取 dynamics 详情 (新增)
				const dynamicsRes = await db.collection('dynamics').limit(5).get();
				this.dynamicsDetail = dynamicsRes.data;
				
				console.log('Database Status:', status);
				console.log('Partners Detail:', partnersRes.data);
				console.log('Dynamics Detail:', dynamicsRes.data);
				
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
		
		async testGuestProfile() {
			this.testResult = 'Asking Cloud for Guest Profile...';
			try {
				// Get a guest ID first
				const db = uniCloud.database();
				const guests = await db.collection('guest_profiles').limit(1).get();
				if (guests.result.data.length === 0) {
					this.testResult = 'No guests found in DB to test with.';
					return;
				}
				const guestId = guests.result.data[0]._id;
				this.testResult += '\nUsing ID: ' + guestId;
				
				const appMain = uniCloud.importObject('app-main');
				const res = await appMain.getGuestProfile({ id: guestId });
				this.testResult += '\nResult: ' + JSON.stringify(res, null, 2);
			} catch (e) {
				this.testResult += '\nError: ' + e.message;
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
