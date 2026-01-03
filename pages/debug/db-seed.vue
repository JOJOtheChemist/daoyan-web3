<template>
	<view class="debug-page">
		<view class="card">
			<view class="title">数据修复工具箱 🧰</view>
			<view class="desc">
				(已精简) 仅包含当前问题修复所需的关键工具。
			</view>
			
			<view class="button-group">
				<view class="section-title">1. 数据清洗与修复</view>
				
				<button class="seed-btn" style="background-color: #FF3B30; color: white;" :loading="loading" @click="handleCleanDuplicates">
					合并重复嘉宾数据 🧹
				</button>
				
				<button class="seed-btn" style="background-color: #34C759; color: white;" :loading="loading" @click="handleFixTypes">
					格式修复 (Type转数组 + Order补全)
				</button>
				
				<button class="seed-btn" style="background-color: #5856D6; color: white;" :loading="loading" @click="handleSyncSourceActivities">
					� 关联修复 (从官方活动表匹配嘉宾)
				</button>
                
                <button class="seed-btn" style="background-color: #007AFF; color: white;" :loading="loading" @click="handleLinkPosters">
                	🖼️ 独立修复活动海报
                </button>
			</view>

            <view class="button-group">
                <view class="section-title">2. 诊断工具 (Job)</view>
                 <view class="search-box">
                 	<input class="input" v-model="searchKeyword" placeholder="输入嘉宾名字 (如 Job)" />
                 	<button class="seed-btn small-btn" style="background-color: #FF9500; color: white;" :loading="loading" @click="handleCheckGuest">
                 		🔍 侦探模式：查询数据
                 	</button>
                 </view>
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
	import { removeDuplicateGuests, checkGuestData, fixGuestTypes, syncActivitiesFromSource, linkActivityPostersOnly } from '@/utils/db-seed.js';

	export default {
		data() {
			return {
				loading: false,
				results: [],
				logs: [],
                searchKeyword: 'Job'
			}
		},
		methods: {
			addLog(msg, type = 'info') {
				this.logs.unshift({ msg, type, time: new Date().toLocaleTimeString() });
			},
			async handleCheckGuest() {
				if (this.loading) return;
				this.loading = true;
				this.results = [];
				this.logs = [];
                const keyword = this.searchKeyword || 'Job';
				this.addLog(`正在查询数据库中所有类似 "${keyword}" 的数据...`);
				
				try {
					const res = await checkGuestData(keyword, (msg) => this.addLog(msg));
					if (res.success) {
						if (res.count === 0) {
							this.addLog('未找到任何相关数据！', 'error');
						} else {
							this.addLog(`共找到 ${res.count} 条数据:`, 'success');
							res.guests.forEach(g => {
								this.addLog(`[${g.id}] ${g.name} | Type: ${g.type} | Order: ${g.order}`);
							});
						}
					} else {
						this.addLog('查询失败: ' + res.error, 'error');
					}
				} catch (e) {
					this.addLog('异常: ' + e.message, 'error');
				} finally {
					this.loading = false;
				}
			},
			async handleFixTypes() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认修复数据',
					content: '此操作将确保所有嘉宾 Type 为数组，并补全 Order 字段。',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('开始修复数据类型...');
							
							try {
								const fixRes = await fixGuestTypes((msg) => this.addLog(msg));
								if (fixRes.success) {
									this.addLog(`修复完成，共修正了 ${fixRes.count} 条记录`, 'success');
									uni.showToast({ title: '修复完成', icon: 'success' });
								} else {
									this.addLog('修复失败: ' + fixRes.error, 'error');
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
			async handleSyncSourceActivities() {
                if (this.loading) return;
                
                uni.showModal({
                    title: '确认关联修复',
                    content: '系统将读取官方活动列表 (official_activities.js)，根据“活动标题”和“嘉宾名字”匹配现有数据，并更新关联关系。不会新建数据。',
                    success: async (res) => {
                        if (res.confirm) {
                            this.loading = true;
                            this.logs = [];
                            this.addLog('正在启动全量同步...');
                            
                            try {
                                const res = await syncActivitiesFromSource((msg) => this.addLog(msg));
                                if (res.success) {
                                    this.addLog(`关联修复完成!`, 'success');
                                    this.addLog(` - 匹配到的嘉宾: ${res.matchedGuestCount} 人次`, 'success');
                                    this.addLog(` - 更新的活动: ${res.updatedCount} 个`, 'success');
                                    uni.showToast({ title: '同步完成', icon: 'success' });
                                } else {
                                    this.addLog('同步失败: ' + res.error, 'error');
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
            async handleLinkPosters() {
                if (this.loading) return;
                
                uni.showModal({
                    title: '确认修复海报',
                    content: '仅关联海报图片，不修改活动或嘉宾信息。',
                    success: async (res) => {
                        if (res.confirm) {
                            this.loading = true;
                            this.logs = [];
                            this.addLog('正在启动海报关联...');
                            
                            try {
                                const res = await linkActivityPostersOnly((msg) => this.addLog(msg));
                                if (res.success) {
                                    this.addLog(`海报修复完成! 共更新 ${res.count} 个活动`, 'success');
                                    uni.showToast({ title: '修复完成', icon: 'success' });
                                } else {
                                    this.addLog('修复失败: ' + res.error, 'error');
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
			async handleCleanDuplicates() {
				if (this.loading) return;
				
				uni.showModal({
					title: '确认合并重复项',
					content: '合并同名嘉宾，保留最早记录，自动迁移活动关联。',
					success: async (res) => {
						if (res.confirm) {
							this.loading = true;
							this.results = [];
							this.logs = [];
							this.addLog('正在扫描并合并重复数据...');
							
							try {
								const seedRes = await removeDuplicateGuests((msg) => this.addLog(msg));
								if (seedRes.success) {
									this.results = [{
										collection: 'guest_profiles',
										success: true,
										count: seedRes.removedCount
									}];
									this.addLog(`合并完成！清理了 ${seedRes.removedCount} 条重复数据，修正了 ${seedRes.updatedActivityCount} 个活动关联。`, 'success');
									uni.showToast({ title: '清理完成', icon: 'success' });
								} else {
									this.addLog('操作失败: ' + seedRes.error, 'error');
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

.search-box {
    display: flex;
    gap: 16rpx;
}

.input {
    flex: 1;
    height: 100rpx;
    background: #222;
    border-radius: 24rpx;
    padding: 0 24rpx;
    color: white;
    font-size: 28rpx;
}

.small-btn {
    width: 200rpx;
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
