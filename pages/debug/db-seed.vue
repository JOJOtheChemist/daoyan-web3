<template>
	<view class="debug-page">
		<view class="card">
			<view class="title">数据库管理工具</view>
			<view class="desc">
				用于同步本地 Mock 数据到云端数据库，或生成模拟统计数据进行测试。
			</view>
			
			<view class="button-group">
				<view class="section-title">全量初始化</view>
				<button class="seed-btn" :loading="loading" @click="handleSeed('normal')">
					{{ loading ? '上传中...' : '上传基础测试数据' }}
				</button>
				<button class="seed-btn real-btn" :loading="loading" @click="handleSeed('real')">
					{{ loading ? '上传中...' : '上传真人测试数据 📸' }}
				</button>
			</view>

			<view class="button-group">
				<view class="section-title">动态数据同步</view>
				<button class="seed-btn identity-btn" :loading="loading" @click="handleSyncGuests">
					{{ loading ? '更新中...' : '同步嘉宾身份标签 🏷️' }}
				</button>
				<button class="seed-btn avatar-btn" :loading="loading" @click="handleUpdateGuestAvatars">
					{{ loading ? '更新中...' : '更新嘉宾头像地址 🖼️' }}
				</button>
				<button class="seed-btn sync-mapping-btn" :loading="loading" @click="handleSyncMappingGuests">
					{{ loading ? '同步中...' : '强制从映射表创建嘉宾 👥' }}
				</button>
				<button class="seed-btn reg-btn" :loading="loading" @click="handleSeedRegistrations">
					{{ loading ? '生成中...' : '模拟生成报名统计 📊' }}
				</button>
				<button class="seed-btn identity-btn" style="background-color: #3A41C6; color: white;" :loading="loading" @click="handleSeedDynamics">
					{{ loading ? '同步中...' : '同步星球动态数据 🌌' }}
				</button>
			</view>
			
			<view v-if="results.length > 0 || logs.length > 0" class="results-container">
				<view class="result-header">
					<text class="result-title">执行记录</text>
					<text class="clear-btn" @click="results = []; logs = []">清空记录</text>
				</view>
				
				<!-- 摘要统计 -->
				<view v-for="(res, index) in results" :key="'res'+index" class="result-item">
					<text class="collection">{{ res.collection }}:</text>
					<text class="status" :class="{ success: res.success }">
						{{ res.success ? '成功 (' + res.count + ' 条)' : '失败' }}
					</text>
				</view>

				<!-- 详细日志 -->
				<scroll-view scroll-y class="log-view" v-if="logs.length > 0">
					<view v-for="(log, idx) in logs" :key="'log'+idx" class="log-item" :class="log.type">
						<text class="log-dot"></text>
						<text class="log-text">{{ log.msg }}</text>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
	import { seedDatabase, updatePartners, updateExperts, updateActivities, updateProducts, updateCourses, syncOfficialGuests, seedRegistrations, updateGuestAvatars, syncMappingGuests, seedDynamics } from '@/utils/db-seed.js';
	import { seedRealDatabase } from '@/utils/db-seed-real.js';

	export default {
		data() {
			return {
				loading: false,
				results: [],
				logs: []
			}
		},
		methods: {
			addLog(msg, type = 'info') {
				this.logs.unshift({ msg, type, time: new Date().toLocaleTimeString() });
			},
			async handleSeed(type) {
				if (this.loading) return;
				
				const isReal = type === 'real';
				uni.showModal({
					title: isReal ? '确认上传真人数据' : '确认上传',
					content: isReal ? '此操作将重置数据库并上传包含高清摄影图片的测试数据，是否继续？' : '此操作将重置数据库并添加基础测试数据，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog(`开始全量初始化 (${type})...`);
							
							try {
								const seedRes = isReal ? await seedRealDatabase() : await seedDatabase();
								if (seedRes.success) {
									this.results = seedRes.results;
									this.addLog('数据上传完成', 'success');
									uni.showToast({ title: '已完成', icon: 'success' });
								} else {
									this.addLog('上传失败: ' + seedRes.error, 'error');
								}
							} catch (e) {
								this.addLog('异常: ' + e.message, 'error');
							} finally {
								this.loading = false;
							}
						}
					}
				});
			},
			async handleSyncGuests() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认同步嘉宾',
					content: '系统将从本地配置提取最新的身份标签并增量更新到云端，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('正在解析本地官方活动配置...');
							
							try {
								const seedRes = await syncOfficialGuests((msg) => this.addLog(msg));
								if (seedRes.success) {
									this.results = [{
										collection: 'guest_profiles',
										success: true,
										count: seedRes.count
									}];
									
									if (seedRes.updatedGuests?.length) {
										this.addLog(`已更新 ${seedRes.updatedGuests.length} 位嘉宾: ${seedRes.updatedGuests.join(', ')}`, 'success');
									}
									if (seedRes.addedGuests?.length) {
										this.addLog(`新增 ${seedRes.addedGuests.length} 位嘉宾: ${seedRes.addedGuests.join(', ')}`, 'success');
									}
									if (!seedRes.updatedGuests?.length && !seedRes.addedGuests?.length) {
										this.addLog('未检测到任何变化');
									}
								} else {
									this.addLog('更新失败: ' + seedRes.error, 'error');
								}
							} catch (e) {
								this.addLog('网络或数据库异常', 'error');
							} finally {
								this.loading = false;
							}
						}
					}
				});
			},
			async handleSeedRegistrations() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认模拟报名',
					content: '此操作将为所有活动随机生成报名记录（嘉宾自动计入），用于测试动态统计图表。',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('正在生成随机报名记录...');
							
							try {
								const seedRes = await seedRegistrations();
								if (seedRes.success) {
									this.results = [{
										collection: 'registrations',
										success: true,
										count: seedRes.count
									}];
									this.addLog(`成功为活动生成了 ${seedRes.count} 条模拟报名记录`, 'success');
								} else {
									this.addLog('生成失败: ' + seedRes.error, 'error');
								}
							} catch (e) {
								this.addLog('操作异常', 'error');
							} finally {
								this.loading = false;
							}
						}
					}
				});
			},
			async handleUpdateGuestAvatars() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认更新头像',
					content: '系统将根据最新的映射表更新所有嘉宾的头像 CDN 地址，是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('开始更新嘉宾头像路径...');
							
							try {
								const seedRes = await updateGuestAvatars((msg) => this.addLog(msg));
								if (seedRes.success) {
									this.results = [{
										collection: 'guest_profiles',
										success: true,
										count: seedRes.count
									}];
									this.addLog(`成功更新了 ${seedRes.count} 位嘉宾的头像地址`, 'success');
									uni.showToast({ title: '更新完成', icon: 'success' });
								} else {
									this.addLog('更新失败: ' + seedRes.error, 'error');
								}
							} catch (e) {
								this.addLog('操作异常: ' + e.message, 'error');
							} finally {
								this.loading = false;
							}
						}
					}
				});
			},
			async handleSyncMappingGuests() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认同步嘉宾',
					content: '系统将遍历头像映射表，确保所有在表中的嘉宾都在数据库中有档案，不存在的将自动创建。是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('正在比对映射表与数据库嘉宾档案...');
							
							try {
								const seedRes = await syncMappingGuests((msg) => this.addLog(msg));
								if (seedRes.success) {
									this.results = [{
										collection: 'guest_profiles',
										success: true,
										count: seedRes.addedCount + seedRes.updatedCount
									}];
									this.addLog(`同步完成！新增 ${seedRes.addedCount} 人，更新 ${seedRes.updatedCount} 人。`, 'success');
									if (seedRes.addedNames && seedRes.addedNames.length > 0) {
										this.addLog(`新增名单: ${seedRes.addedNames.join(', ')}`, 'info');
									}
									uni.showToast({ title: '同步完成', icon: 'success' });
								} else {
									this.addLog('同步失败: ' + seedRes.error, 'error');
								}
							} catch (e) {
								this.addLog('操作异常: ' + e.message, 'error');
							} finally {
								this.loading = false;
							}
						}
					}
				});
			},
			async handleSeedDynamics() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认同步动态',
					content: '此操作将重置星球动态数据，并关联现有嘉宾档案。是否继续？',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('正在准备同步动态数据...');
							
							try {
								const seedRes = await seedDynamics((msg) => this.addLog(msg));
								if (seedRes.success) {
									this.results = [{
										collection: 'dynamics',
										success: true,
										count: seedRes.count
									}];
									this.addLog(`成功同步了 ${seedRes.count} 条动态数据`, 'success');
									uni.showToast({ title: '同步完成', icon: 'success' });
								} else {
									this.addLog('同步失败: ' + seedRes.error, 'error');
								}
							} catch (e) {
								this.addLog('操作异常: ' + e.message, 'error');
							} finally {
								this.loading = false;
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
	padding: 40rpx;
	box-sizing: border-box;
}

.card {
	background: #121212;
	border-radius: 48rpx;
	padding: 48rpx;
	width: 100%;
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.title {
	font-size: 40rpx;
	font-weight: 800;
	color: #FFFFFF;
	margin-bottom: 12rpx;
}

.desc {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 48rpx;
	line-height: 1.5;
}

.button-group {
	margin-bottom: 40rpx;
}

.section-title {
	font-size: 22rpx;
	color: #444;
	font-weight: 700;
	letter-spacing: 2rpx;
	margin-bottom: 20rpx;
	text-transform: uppercase;
}

.seed-btn {
	background: #222;
	color: #EEE;
	font-size: 28rpx;
	font-weight: 700;
	border-radius: 24rpx;
	height: 100rpx;
	line-height: 100rpx;
	border: 1px solid rgba(255,255,255,0.05);
    margin-bottom: 20rpx;
	transition: all 0.2s;
}

.seed-btn:active {
	transform: scale(0.98);
	opacity: 0.8;
}

.real-btn { background: linear-gradient(to right, #2D3436, #000); }

.identity-btn { 
	background: #CCFF00; 
	color: #050505;
	border: none;
}
.reg-btn {
	background: rgba(204, 255, 0, 0.1);
	color: #CCFF00;
	border: 1px solid rgba(204, 255, 0, 0.2);
}
.avatar-btn {
	background: #3A41C6;
	color: #FFF;
	border: none;
}
.sync-mapping-btn {
	background: #FF3B30;
	color: #FFF;
	border: none;
}

.results-container {
	margin-top: 40rpx;
	background: rgba(255, 255, 255, 0.02);
	border-radius: 32rpx;
	padding: 32rpx;
	border: 1px solid rgba(255, 255, 255, 0.03);
}

.result-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.result-title {
	font-size: 24rpx;
	color: #888;
	font-weight: 700;
}

.clear-btn {
	font-size: 22rpx;
	color: #555;
	padding: 8rpx 16rpx;
}

.result-item {
	display: flex;
	justify-content: space-between;
	font-size: 24rpx;
	margin-bottom: 16rpx;
	padding-bottom: 16rpx;
	border-bottom: 1px solid rgba(255,255,255,0.02);
}

.collection { color: #BBB; }
.status.success { color: #CCFF00; font-weight: 700; }

.log-view {
	max-height: 300rpx;
	margin-top: 20rpx;
}

.log-item {
	display: flex;
	align-items: flex-start;
	gap: 12rpx;
	margin-bottom: 12rpx;
	font-size: 22rpx;
	line-height: 1.4;
}

.log-dot {
	width: 8rpx;
	height: 8rpx;
	border-radius: 50%;
	background: #444;
	margin-top: 10rpx;
	flex-shrink: 0;
}

.log-text { color: #888; }
.log-item.success .log-text { color: #4ade80; }
.log-item.success .log-dot { background: #4ade80; }
.log-item.error .log-text { color: #f43f5e; }
.log-item.error .log-dot { background: #f43f5e; }

</style>
