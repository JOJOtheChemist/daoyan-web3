<template>
	<view class="debug-page">
		<view class="card">
			<view class="title">数据库初始化工具</view>
			<view class="desc">点击下方第一个按钮上传基础测试数据，第二个按钮上传高清真人摄影测试数据。</view>
			<button class="seed-btn" :loading="loading" @click="handleSeed('normal')">
				{{ loading ? '上传中...' : '上传测试数据' }}
			</button>
			<button class="seed-btn real-btn" :loading="loading" @click="handleSeed('real')">
				{{ loading ? '上传中...' : '上传真人测试数据 📸' }}
			</button>
			<button class="seed-btn update-btn" :loading="loading" @click="handleUpdatePartners">
				{{ loading ? '更新中...' : '一键更新共建生态 Logo' }}
			</button>
			<button class="seed-btn expert-btn" :loading="loading" @click="handleUpdateExperts">
				{{ loading ? '更新中...' : '一键更新专家信息' }}
			</button>
			<button class="seed-btn activities-btn" :loading="loading" @click="handleUpdateActivities">
				{{ loading ? '更新中...' : '一键更新活动与专家关联' }}
			</button>
			<button class="seed-btn products-btn" :loading="loading" @click="handleUpdateProducts">
				{{ loading ? '更新中...' : '一键更新产品数据' }}
			</button>
			<button class="seed-btn courses-btn" :loading="loading" @click="handleUpdateCourses">
				{{ loading ? '更新中...' : '一键更新课程数据' }}
			</button>
			
			<view v-if="results.length > 0" class="results">
				<view class="result-title">执行结果：</view>
				<view v-for="(res, index) in results" :key="index" class="result-item">
					<text class="collection">{{ res.collection }}:</text>
					<text class="status" :class="{ success: res.success }">
						{{ res.success ? '成功 (' + res.count + ' 条)' : '失败' }}
					</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { seedDatabase, updatePartners, updateExperts, updateActivities, updateProducts, updateCourses } from '@/utils/db-seed.js';
	import { seedRealDatabase } from '@/utils/db-seed-real.js';

	export default {
		data() {
			return {
				loading: false,
				results: []
			}
		},
		methods: {
			async handleSeed(type) {
				if (this.loading) return;
				
				const isReal = type === 'real';
				uni.showModal({
					title: isReal ? '确认上传真人数据' : '确认上传',
					content: isReal ? '此操作将上传包含高清摄影图片的测试数据，是否继续？' : '此操作将向数据库添加基础测试数据，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							
							const seedRes = isReal ? await seedRealDatabase() : await seedDatabase();
							this.loading = false;
							
							if (seedRes.success) {
								this.results = seedRes.results;
								uni.showToast({
									title: '数据上传完成',
									icon: 'success'
								});
							} else {
								uni.showModal({
									title: '上传失败',
									content: seedRes.error,
									showCancel: false
								});
							}
						}
					}
				});
			},
			async handleUpdatePartners() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认更新 Logo',
					content: '此操作将重置并更新共建生态合作伙伴的 Logo 信息，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							
							const seedRes = await updatePartners();
							this.loading = false;
							
							if (seedRes.success) {
								this.results = [{
									collection: 'partners',
									success: true,
									count: seedRes.count
								}];
								uni.showToast({
									title: 'Logo 更新完成',
									icon: 'success'
								});
							} else {
								uni.showModal({
									title: '更新失败',
									content: seedRes.error,
									showCancel: false
								});
							}
						}
					}
				});
			},
			async handleUpdateExperts() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认更新专家信息',
					content: '此操作将重置并更新所有专家与嘉宾的信息，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							
							const seedRes = await updateExperts();
							this.loading = false;
							
							if (seedRes.success) {
								this.results = [{
									collection: 'guest_profiles',
									success: true,
									count: seedRes.count
								}];
								uni.showToast({
									title: '专家信息更新完成',
									icon: 'success'
								});
							} else {
								uni.showModal({
									title: '更新失败',
									content: seedRes.error,
									showCancel: false
								});
							}
						}
					}
				});
			},
			async handleUpdateActivities() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认更新活动',
					content: '此操作将重置并更新所有活动数据，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							
							const seedRes = await updateActivities();
							this.loading = false;
							
							if (seedRes.success) {
								this.results = [{
									collection: 'activities',
									success: true,
									count: seedRes.count
								}];
								uni.showToast({
									title: '活动更新完成',
									icon: 'success'
								});
							} else {
								uni.showModal({
									title: '更新失败',
									content: seedRes.error,
									showCancel: false
								});
							}
						}
					}
				});
			},
			async handleUpdateProducts() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认更新产品',
					content: '此操作将重置并更新所有产品数据（包含特性和创始人），是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							
							const appMain = uniCloud.importObject('app-main');
							const seedRes = await appMain.cloudSeedProducts();
							this.loading = false;
							
							if (seedRes.code === 0) {
								this.results = [{
									collection: 'products',
									success: true,
									count: seedRes.count
								}];
								uni.showModal({
									title: '产品更新完成 (云端)',
									content: `${seedRes.message}\n数量: ${seedRes.count}\n关联: ${seedRes.links}`,
									showCancel: false
								});
							} else {
								uni.showModal({
									title: '更新失败',
									content: seedRes.message,
									showCancel: false
								});
							}
						}
					}
				});
			},
			async handleUpdateCourses() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认更新课程',
					content: '此操作将重置并更新所有课程数据，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							
							const appMain = uniCloud.importObject('app-main');
							const seedRes = await appMain.cloudSeedCourses();
							this.loading = false;
							
							if (seedRes.code === 0) {
								this.results = [{
									collection: 'courses',
									success: true,
									count: seedRes.count
								}];
								uni.showModal({
									title: '课程更新完成 (云端)',
									content: seedRes.message,
									showCancel: false
								});
							} else {
								uni.showModal({
									title: '更新失败',
									content: seedRes.message,
									showCancel: false
								});
							}
						}
					}
				});
			}
		}
	}
</script>

<style scoped>
.debug-page {
	min-height: 100vh;
	background-color: #050505;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 40rpx;
	box-sizing: border-box;
}

.card {
	background: #121212;
	border-radius: 40rpx;
	padding: 60rpx;
	width: 100%;
	border: 1px solid rgba(255, 255, 255, 0.05);
	text-align: center;
}

.title {
	font-size: 44rpx;
	font-weight: 800;
	color: #FFFFFF;
	margin-bottom: 20rpx;
}

.desc {
	font-size: 28rpx;
	color: #999;
	margin-bottom: 60rpx;
	line-height: 1.6;
}

.seed-btn {
	background: #CCFF00;
	color: #050505;
	font-weight: 700;
	border-radius: 99rpx;
	height: 100rpx;
	line-height: 100rpx;
	border: none;
    margin-bottom: 20rpx;
}

.real-btn {
    background: linear-gradient(to right, #CCFF00, #4ade80);
}

.update-btn {
    background: linear-gradient(to right, #4ade80, #3b82f6);
}

.expert-btn {
    background: linear-gradient(to right, #3b82f6, #8b5cf6);
}
.activities-btn {
    background: linear-gradient(to right, #f43f5e, #fb923c);
}
.products-btn {
    background: linear-gradient(to right, #fb923c, #CCFF00);
}
.courses-btn {
    background: linear-gradient(to right, #CCFF00, #3A41C6);
}

.results {
	margin-top: 60rpx;
	text-align: left;
	background: rgba(255, 255, 255, 0.02);
	padding: 30rpx;
	border-radius: 20rpx;
}

.result-title {
	font-size: 24rpx;
	color: #666;
	margin-bottom: 20rpx;
}

.result-item {
	display: flex;
	justify-content: space-between;
	font-size: 26rpx;
	margin-bottom: 12rpx;
}

.collection {
	color: #BBB;
}

.status.success {
	color: #CCFF00;
}
</style>
