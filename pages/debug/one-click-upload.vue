<template>
	<view class="one-click-page">
		<view class="card">
			<view class="title">🚀 一键上传所有 Logo</view>
			<view class="desc">这个页面会自动上传 static/logos-temp 文件夹中的所有 Logo 并更新数据库</view>
			
			<button 
				class="upload-btn" 
				:loading="uploading" 
				@click="uploadAll"
			>
				{{ uploading ? '上传中...' : '🚀 开始上传' }}
			</button>
		</view>
		
		<view class="card" style="margin-top: 40rpx;">
			<view class="title">📅 活动数据管理</view>
			<view class="desc">支持自动上传活动、封面图及分享嘉宾照片</view>
			
			<button 
				class="upload-btn" 
				style="background: linear-gradient(to right, #00CCFF, #3b82f6); margin-bottom: 20rpx;"
				:loading="activityUploading" 
				@click="uploadActivities(true)"
			>
				{{ activityUploading ? '正在补全...' : '✨ 一键补全缺失信息 (推荐)' }}
			</button>

			<button 
				class="upload-btn" 
				style="background: rgba(255,255,255,0.05); color: #999; font-size: 24rpx; height: 80rpx; line-height: 80rpx;"
				:loading="activityUploading" 
				@click="uploadActivities(false)"
			>
				⚠️ 强制全新上传 (可能导致重复)
			</button>
			
			<button 
				class="upload-btn" 
				style="background: #ef4444; color: white; margin-top: 20rpx;"
				@click="cleanDuplicates"
			>
				🧹 清理重复活动 (按标题去重)
			</button>
			
			<button 
				class="upload-btn" 
				style="background: #3b82f6; color: white; margin-top: 20rpx;"
				@click="fixActivityStatus"
			>
				🛠️ 修复活动状态 (补充结束时间)
			</button>

			<button 
				class="upload-btn" 
				style="background: linear-gradient(to right, #CCFF00, #4ade80); margin-top: 40rpx;"
				:loading="officialUploading" 
				@click="uploadOfficialActivities"
			>
				{{ officialUploading ? '同步中...' : '🍀 批量同步官方活动 (47场)' }}
			</button>

			<button 
				class="upload-btn" 
				style="background: linear-gradient(to right, #00F0FF, #3b82f6); margin-top: 20rpx;"
				:loading="guestSyncing" 
				@click="syncGuestProfiles"
			>
				{{ guestSyncing ? '同步中...' : '🧬 同步专家/嘉宾资料库' }}
			</button>
		</view>
		
		<view class="card" style="margin-top: 40rpx;">
			<view class="title">📸 分享图片管理</view>
			<view class="desc">上传16:9分享预览图到云存储，用于积分链接转发</view>
			
			<button 
				class="upload-btn" 
				style="background: linear-gradient(to right, #CCFF00, #ecb834);"
				:loading="shareImageUploading" 
				@click="uploadShareImage"
			>
				{{ shareImageUploading ? '上传中...' : '📤 上传分享图片 (16:9)' }}
			</button>
			
			<view v-if="shareImageUrl" style="margin-top: 20rpx; padding: 20rpx; background: rgba(204,255,0,0.1); border-radius: 20rpx;">
				<text style="font-size: 24rpx; color: #CCFF00; display: block; margin-bottom: 10rpx;">✅ 图片URL:</text>
				<text style="font-size: 22rpx; color: #999; word-break: break-all;">{{ shareImageUrl }}</text>
				<button 
					style="margin-top: 15rpx; background: #3A41C6; color: white; font-size: 24rpx; height: 60rpx; line-height: 60rpx; border-radius: 30rpx;"
					@click="copyShareImageUrl"
				>
					复制URL
				</button>
			</view>
		</view>

		<view v-if="logs.length > 0" class="logs">
			<view class="log-title">执行日志：</view>
			<view v-for="(log, index) in logs" :key="index" class="log-item" :class="log.type">
				{{ log.message }}
			</view>
		</view>
		
		<button class="back-btn" @click="goBack">返回</button>
	</view>
</template>

<script>
import { officialActivities } from '@/static/activity-temp/official_activities.js';
import { guest_profiles } from '@/utils/db-seed/data/guest-profiles.js';
const activitiesData = []; // Legacy placeholder
const db = uniCloud.database();

export default {
	data() {
		return {
			uploading: false,
			activityUploading: false,
			officialUploading: false,
			guestSyncing: false,
			shareImageUploading: false,
			shareImageUrl: '',
			logs: []
		};
	},
	methods: {
		addLog(message, type = 'info') {
			this.logs.push({ message, type });
			console.log(message);
		},

		
		async uploadAll() {
            // ... (keep existing Logo upload logic)
        },

		async uploadActivities(isIncremental = true) {
			if (this.activityUploading) return;
			
			this.activityUploading = true;
			this.logs = [];
			
			try {
				this.addLog(`🚀 准备处理 ${activitiesData.length} 场活动 (模式: ${isIncremental ? '增量补全' : '全新上传'})...`, 'info');
				
				// Helper for parsing time
				const parseActivityTime = (timeStr) => {
					if (!timeStr) {
						const now = Date.now();
						return { start: now, end: now + 8 * 3600 * 1000 };
					}
					
					try {
						// 1. Clean up string: 2025年09月06日 -> 2025/09/06
						let s = timeStr.trim()
							.replace(/年|月/g, '/')
							.replace(/日/g, ' ')
							.replace(/\./g, '/');
							
						// 2. Split range
						// Supports: "2025/09/06 14:00-17:00", "2025/09/06 14:00~17:00", "2025/09/06 14:00到17:00"
						const parts = s.split(/~|到|-/).map(p => p.trim());
						const startPart = parts[0]; // "2025/09/06 14:00"
						
						let startDate = new Date(startPart);
						if (isNaN(startDate.getTime())) {
							console.warn('Invalid start date:', startPart);
							startDate = new Date();
						}
						
						let endDate = new Date(startDate.getTime() + 4 * 3600 * 1000); // Default duration 4h
						
						if (parts.length > 1) {
							const endPart = parts[parts.length - 1]; // "17:00" or "2025/09/07 17:00"
							
							// Check if endPart includes date (has /)
							if (endPart.includes('/')) {
								const e = new Date(endPart);
								if (!isNaN(e.getTime())) endDate = e;
							} else {
								// Assume it's time only, use start date's YMD
								const dateParams = startPart.split(' ')[0];
								const e = new Date(dateParams + ' ' + endPart);
								if (!isNaN(e.getTime())) endDate = e;
							}
						}
						
						return { start: startDate.getTime(), end: endDate.getTime() };
					} catch (e) {
						console.error('Date parse error:', e);
						const now = Date.now();
						return { start: now, end: now + 8 * 3600 * 1000 };
					}
				};

				for (const activity of activitiesData) {
					this.addLog(`⏳ 正在处理: ${activity.title}`, 'info');
					
					// 0. Check existence
					let existingActivity = null;
					if (isIncremental) {
						const actRes = await db.collection('activities').where({ title: activity.title }).get();
						const data = actRes.result ? actRes.result.data : (actRes.data || []);
						if (data.length > 0) {
							existingActivity = data[0];
							this.addLog(`   ℹ️ 活动已存在，将检查嘉宾信息`, 'info');
						}
					}

					// 1. Cover image
					let coverFileID = existingActivity ? existingActivity.cover_image : '';
					if (!coverFileID && activity.local_image_path) {
						try {
							const timestamp = Date.now();
							const ext = activity.local_image_path.split('.').pop();
							const cloudPath = `activity-covers/${activity.folder}_${timestamp}.${ext}`;
							
							const uploadRes = await uniCloud.uploadFile({
								filePath: activity.local_image_path,
								cloudPath: cloudPath,
								fileType: 'image'
							});
							coverFileID = uploadRes.fileID;
							this.addLog(`   ✅ 封面图上传成功`, 'success');
						} catch (e) {
							this.addLog(`   ❌ 封面图上传失败: ${e.message}`, 'error');
						}
					}

					// 2. Guests
					const speakerIds = [];
					if (activity.guests && activity.guests.length > 0) {
						for (const guest of activity.guests) {
							try {
								// Find existing guest
								const guestRes = await db.collection('guest_profiles').where({ name: guest.name }).get();
								const existingGuests = guestRes.result ? guestRes.result.data : (guestRes.data || []);
								
								let guestId = '';
								if (existingGuests.length > 0) {
									const existingGuest = existingGuests[0];
									guestId = existingGuest._id;
									
									// Update avatar if missing
									if (guest.local_photo && !existingGuest.avatar) {
										this.addLog(`   ⏳ 正在上传 ${guest.name} 的照片...`, 'info');
										const timestamp = Date.now();
										const ext = guest.local_photo.split('.').pop();
										const cloudPath = `guest-photos/${guest.name}_${timestamp}.${ext}`;
										
										const uploadRes = await uniCloud.uploadFile({
											filePath: guest.local_photo,
											cloudPath: cloudPath,
											fileType: 'image'
										});
										
										await db.collection('guest_profiles').doc(guestId).update({
											avatar: uploadRes.fileID
										});
										this.addLog(`   ✅ ${guest.name} 照片补全成功`, 'success');
									}
								} else {
									// Create new guest
									let avatarId = '';
									if (guest.local_photo) {
										try {
											this.addLog(`   👤 正在上传新嘉宾 ${guest.name} 的照片...`, 'info');
											const timestamp = Date.now();
											const ext = guest.local_photo.split('.').pop();
											const cloudPath = `guest-photos/${guest.name}_${timestamp}.${ext}`;
											const uploadRes = await uniCloud.uploadFile({
												filePath: guest.local_photo,
												cloudPath: cloudPath,
												fileType: 'image'
											});
											avatarId = uploadRes.fileID;
										} catch (e) {
											this.addLog(`   ❌ 嘉宾照片上传失败: ${e.message}`, 'error');
										}
									}

									const newGuest = {
										name: guest.name,
										title: guest.title || '',
										avatar: avatarId,
										type: ['guest'],
										order: 0
									};
									const addRes = await db.collection('guest_profiles').add(newGuest);
									guestId = addRes.result ? addRes.result.id : addRes.id;
									this.addLog(`   🆕 已新建嘉宾: ${guest.name}`, 'success');
								}
								speakerIds.push(guestId);
							} catch (e) {
								this.addLog(`   ❌ 处理嘉宾 ${guest.name} 失败: ${e.message}`, 'error');
							}
						}
					}
					
					const { start, end } = parseActivityTime(activity.time);

					// 3. Write/Update Activity
					if (!existingActivity) {
						try {
							const activityDoc = {
								title: activity.title,
								description: activity.title, 
								cover_image: coverFileID,
								start_date: start,
								end_date: end,
								status: 1, 
								type: 'offline',
								location: {
									name: activity.address || '北京',
									address: activity.address || ''
								},
								speakers: speakerIds,
								tags: ['Hot'],
								price: 0,
								currency: 'CNY'
							};

							await db.collection('activities').add(activityDoc);
							this.addLog(`   🎉 新活动上传完成 (${new Date(start).toLocaleDateString()})`, 'success');
						} catch (e) {
							this.addLog(`   ❌ 写入活动表失败: ${e.message}`, 'error');
						}
					} else {
						// Update existing
						if (isIncremental) {
							await db.collection('activities').doc(existingActivity._id).update({
								speakers: speakerIds,
								start_date: start,
								end_date: end,
								location: {
									name: activity.address || existingActivity.location.name,
									address: activity.address || existingActivity.location.address
								}
							});
							this.addLog(`   ✅ 已更新活动信息 (时间/嘉宾)`, 'success');
						}
					}
				}
				
				this.addLog('🏁 所有活动处理完成！', 'success');
				uni.showToast({ title: '上传完成', icon: 'success' });
				
			} catch (error) {
				this.addLog(`❌ 全局错误: ${error.message}`, 'error');
			} finally {
				this.activityUploading = false;
			}

		},
		
		async cleanDuplicates() {
			if (this.uploading || this.activityUploading) return;
			
			this.addLog('🧹 开始扫描并清理重复活动...', 'info');
			try {
				const appMain = uniCloud.importObject('app-main');
				const res = await appMain.removeDuplicateActivities();
				
				if (res.code === 0) {
					if (res.deletedCount > 0) {
						this.addLog(`✅ ${res.message}`, 'success');
					} else {
						this.addLog(`✨ ${res.message}`, 'info');
					}
				} else {
					this.addLog(`❌ 清理失败: ${res.message}`, 'error');
				}
			} catch (e) {
				this.addLog(`❌ 调用云对象失败: ${e.message}`, 'error');
			}
		},
		
		async fixActivityStatus() {
			if (this.uploading || this.activityUploading) return;
			
			this.addLog('🛠️ 开始修复活动结束时间...', 'info');
			try {
				const appMain = uniCloud.importObject('app-main');
				const res = await appMain.fixActivityEndDates();
				this.addLog(`✅ ${res.message}`, 'success');
			} catch (e) {
				this.addLog(`❌ 修复失败: ${e.message}`, 'error');
			}
		},

		async uploadOfficialActivities() {
            // ... (keep existing implementation)
        },
		
		async syncGuestProfiles() {
			if (this.guestSyncing) return;
			this.guestSyncing = true;
			this.logs = [];
			
			try {
				this.addLog(`🚀 准备同步 ${guest_profiles.length} 位专家/嘉宾资料...`, 'info');
				
				for (const guest of guest_profiles) {
					this.addLog(`⏳ 处理嘉宾: ${guest.name}`, 'info');
					
					// 1. Sync Avatar
					let avatarUrl = guest.avatar;
					if (guest.avatar && guest.avatar.startsWith('/static')) {
						try {
							this.addLog(`   👤 正在上传照片: ${guest.avatar}`, 'info');
							const timestamp = Date.now();
							const ext = guest.avatar.split('.').pop();
							const cloudPath = `guest-photos/${guest.name}_${timestamp}.${ext}`;
							
							const uploadRes = await uniCloud.uploadFile({
								filePath: guest.avatar,
								cloudPath: cloudPath,
								fileType: 'image'
							});
							avatarUrl = uploadRes.fileID;
							this.addLog(`   ✅ 照片上传成功`, 'success');
						} catch (e) {
							this.addLog(`   ⚠️ 照片上传识别，保留路径: ${e.message}`, 'error');
						}
					}
					
					// 2. Update DB
					const res = await db.collection('guest_profiles').where({ name: guest.name }).get();
					const existing = res.result ? res.result.data : (res.data || []);
					
					const guestDoc = {
						...guest,
						avatar: avatarUrl,
						updated_at: Date.now()
					};
					
					if (existing.length > 0) {
						await db.collection('guest_profiles').doc(existing[0]._id).update(guestDoc);
						this.addLog(`   ✅ 资料更新成功`, 'success');
					} else {
						guestDoc.created_at = Date.now();
						await db.collection('guest_profiles').add(guestDoc);
						this.addLog(`   🆕 新嘉宾入库成功`, 'success');
					}
				}
				
				this.addLog('🏁 嘉宾资料库同步完成！', 'success');
				uni.showToast({ title: '同步完成', icon: 'success' });
				
			} catch (e) {
				this.addLog(`❌ 同步失败: ${e.message}`, 'error');
			} finally {
				this.guestSyncing = false;
			}
		},
		
		async uploadOfficialActivities() {
			if (this.officialUploading) return;
			this.officialUploading = true;
			this.logs = [];

			try {
				this.addLog(`🚀 准备同步 ${officialActivities.length} 场官方活动...`, 'info');

				// Helper for parsing time (Specialized for official data)
				const parseOfficialTime = (timeStr) => {
					if (!timeStr) return { start: Date.now(), end: Date.now() + 3 * 3600 * 1000 };
					
					try {
						// Clean: 2024.11.16 or 2024年11月23日 14:00~16:00
						let s = timeStr.trim()
							.replace(/年|月/g, '/')
							.replace(/日/g, ' ')
							.replace(/\./g, '/');
							
						const parts = s.split(/~|到|-/).map(p => p.trim());
						const startPart = parts[0];
						
						let startMs = new Date(startPart).getTime();
						if (isNaN(startMs)) {
							// If only YYYY/MM/DD, set to 14:00
							startMs = new Date(startPart + ' 14:00').getTime();
						}
						
						let endMs = startMs + 3 * 3600 * 1000; // Default 3h

						if (parts.length > 1) {
							const endPart = parts[1];
							if (endPart.includes(':')) {
								// Extract time HH:mm
								const dateStr = startPart.split(' ')[0];
								const e = new Date(dateStr + ' ' + endPart).getTime();
								if (!isNaN(e)) endMs = e;
							}
						}
						
						return { start: startMs, end: endMs };
					} catch (e) {
						return { start: Date.now(), end: Date.now() + 3 * 3600 * 1000 };
					}
				};

				for (const activity of officialActivities) {
					this.addLog(`⏳ 处理: ${activity.title}`, 'info');

					// 1. Process Guests (Raw names/titles)
					const speakerIds = [];
					for (const guest of (activity.raw_guests || [])) {
						try {
							const guestRes = await db.collection('guest_profiles').where({ name: guest.name }).get();
							const existing = guestRes.result ? guestRes.result.data : (guestRes.data || []);
							
							if (existing.length > 0) {
								speakerIds.push(existing[0]._id);
								// Update title if needed? Keeping existing for now
							} else {
								const addRes = await db.collection('guest_profiles').add({
									name: guest.name,
									title: guest.title || '',
									avatar: '', // Placeholder
									type: ['guest'],
									order: 0,
									created_at: Date.now()
								});
								speakerIds.push(addRes.result ? addRes.result.id : addRes.id);
								this.addLog(`   👤 新建嘉宾: ${guest.name}`, 'success');
							}
						} catch (e) {
							this.addLog(`   ❌ 嘉宾 ${guest.name} 处理失败`, 'error');
						}
					}

					const { start, end } = parseOfficialTime(activity.raw_time);

					// 2. Clear old version if exists (to avoid duplicates)
					await db.collection('activities').where({ title: activity.title }).remove();

					// 3. Create Activity
					const activityDoc = {
						title: activity.title,
						description: activity.description,
						cover_image: activity.cover_image,
						start_date: start,
						end_date: end,
						status: 1,
						type: 'offline',
						location: activity.location,
						speakers: speakerIds,
						tags: activity.tags,
						price: activity.price,
						currency: activity.currency,
						created_at: Date.now(),
						updated_at: Date.now()
					};

					await db.collection('activities').add(activityDoc);
					this.addLog(`   ✅ 同步成功`, 'success');
				}

				this.addLog('🏁 官方活动同步完成！', 'success');
				uni.showToast({ title: '同步完成', icon: 'success' });
			} catch (e) {
				this.addLog(`❌ 全局错误: ${e.message}`, 'error');
			} finally {
				this.officialUploading = false;
			}
		},
		
		async uploadShareImage() {
			if (this.shareImageUploading) return;
			
			this.shareImageUploading = true;
			this.logs = [];
			
			try {
				this.addLog('📸 准备上传分享图片...', 'info');
				
				// File path to the compressed share image
				const filePath = '/share-assets/invite-share-compressed.jpg';
				const cloudPath = 'share/invite-share.jpg';
				
				this.addLog('⏳ 正在上传到云存储...', 'info');
				
				const uploadRes = await uniCloud.uploadFile({
					filePath: filePath,
					cloudPath: cloudPath,
					fileType: 'image'
				});
				
				if (uploadRes.fileID) {
					this.shareImageUrl = uploadRes.fileID;
					this.addLog(`✅ 上传成功！`, 'success');
					this.addLog(`📎 文件ID: ${uploadRes.fileID}`, 'success');
					this.addLog('', 'info');
					this.addLog('📝 下一步：', 'info');
					this.addLog('1. 复制上方的URL', 'info');
					this.addLog('2. 打开 components/profile/InviteShareSheet.vue', 'info');
					this.addLog('3. 找到 getShareConfig() 方法中的 imageUrl 字段', 'info');
					this.addLog('4. 替换为上方的URL', 'info');
					
					uni.showToast({ 
						title: '上传成功！', 
						icon: 'success',
						duration: 2000
					});
				} else {
					this.addLog('❌ 上传失败：未返回文件ID', 'error');
					uni.showToast({ title: '上传失败', icon: 'none' });
				}
				
			} catch (e) {
				this.addLog(`❌ 上传失败: ${e.message}`, 'error');
				uni.showToast({ title: '上传失败', icon: 'none' });
			} finally {
				this.shareImageUploading = false;
			}
		},
		
		copyShareImageUrl() {
			uni.setClipboardData({
				data: this.shareImageUrl,
				success: () => {
					uni.showToast({ title: 'URL已复制', icon: 'success' });
				}
			});
		},
		
		goBack() {
			uni.navigateBack();
		}
	}
};
</script>

<style scoped>
.one-click-page {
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
	line-height: 1.6;
}

.upload-btn {
	background: linear-gradient(to right, #CCFF00, #4ade80);
	color: #050505;
	font-weight: 700;
	border-radius: 99rpx;
	height: 100rpx;
	line-height: 100rpx;
	border: none;
	margin-bottom: 40rpx;
	font-size: 32rpx;
}

.logs {
	background: rgba(255, 255, 255, 0.02);
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
	max-height: 800rpx;
	overflow-y: auto;
}

.log-title {
	font-size: 28rpx;
	color: #CCFF00;
	margin-bottom: 20rpx;
	font-weight: 600;
}

.log-item {
	font-size: 24rpx;
	padding: 12rpx 0;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
	font-family: monospace;
}

.log-item.info {
	color: #BBB;
}

.log-item.success {
	color: #4ade80;
}

.log-item.error {
	color: #ef4444;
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
