<template>
	<view class="upload-logos-page">
		<view class="header">
			<text class="title">上传合作伙伴Logo</text>
			<text class="subtitle">将logo上传到云存储并更新数据库</text>
		</view>

		<view class="partners-list">
			<view 
				v-for="(partner, index) in partners" 
				:key="partner._id || index"
				class="partner-item"
			>
				<view class="partner-info">
					<text class="partner-name">{{ partner.name }}</text>
					<text class="partner-status" :class="(uploadStatus[partner.name] && uploadStatus[partner.name].class) || ''">
						{{ (uploadStatus[partner.name] && uploadStatus[partner.name].text) || '未上传' }}
					</text>
				</view>

				<view class="logo-preview">
					<image 
						v-if="uploadedLogos[partner.name]" 
						:src="uploadedLogos[partner.name]" 
						class="preview-image"
						mode="aspectFit"
					/>
					<view v-else class="placeholder">
						<text class="placeholder-text">{{ partner.name }}</text>
					</view>
				</view>

				<button 
					class="upload-btn" 
					@click="selectAndUploadLogo(partner)"
					:disabled="uploading"
				>
					{{ uploading && currentUpload === partner.name ? '上传中...' : '选择文件' }}
				</button>
			</view>
		</view>

		<view class="actions">
			<button 
				class="save-btn" 
				@click="saveAllLogos"
				:disabled="uploading || Object.keys(uploadedLogos).length === 0"
			>
				保存所有Logo到数据库
			</button>
			<button class="back-btn" @click="goBack">返回</button>
		</view>

		<view v-if="resultMessage" class="result-message" :class="resultClass">
			{{ resultMessage }}
		</view>
	</view>
</template>

<script>
import { uploadLogoFile, updatePartnersLogos, getAllPartners } from '@/utils/db-seed/index.js';

export default {
	data() {
		return {
			partners: [],
			uploadedLogos: {}, // { partnerName: cloudFileID }
			uploadStatus: {}, // { partnerName: { text: '状态', class: 'success/error/pending' } }
			uploading: false,
			currentUpload: '',
			resultMessage: '',
			resultClass: ''
		};
	},
	async onLoad() {
		await this.loadPartners();
	},
	methods: {
		async loadPartners() {
			try {
				const result = await getAllPartners();
				if (result.success) {
					this.partners = result.data;
					// 初始化已有的logo
					result.data.forEach(partner => {
						if (partner.logo && partner.logo.startsWith('cloud://')) {
							this.uploadedLogos[partner.name] = partner.logo;
							this.uploadStatus[partner.name] = {
								text: '已有云存储',
								class: 'success'
							};
						}
					});
				} else {
					this.showResult('加载合作伙伴列表失败: ' + result.error, 'error');
				}
			} catch (error) {
				console.error('加载合作伙伴失败:', error);
				this.showResult('加载失败: ' + error.message, 'error');
			}
		},

		async selectAndUploadLogo(partner) {
			try {
				// 选择图片
				const res = await uni.chooseImage({
					count: 1,
					sizeType: ['compressed'],
					sourceType: ['album', 'camera']
				});

				if (res.tempFilePaths && res.tempFilePaths.length > 0) {
					this.uploading = true;
					this.currentUpload = partner.name;
					this.uploadStatus[partner.name] = {
						text: '上传中...',
						class: 'pending'
					};

					// 上传到云存储
					const uploadResult = await uploadLogoFile({
						path: res.tempFilePaths[0],
						name: `${partner.name}.png`
					}, partner.name);

					if (uploadResult.success) {
						// 保存云存储ID
						this.uploadedLogos[partner.name] = uploadResult.fileID;
						this.uploadStatus[partner.name] = {
							text: '上传成功',
							class: 'success'
						};
						this.showResult(`${partner.name} logo上传成功!`, 'success');
					} else {
						this.uploadStatus[partner.name] = {
							text: '上传失败',
							class: 'error'
						};
						this.showResult(`上传失败: ${uploadResult.error}`, 'error');
					}
				}
			} catch (error) {
				console.error('选择/上传图片失败:', error);
				this.uploadStatus[partner.name] = {
					text: '上传失败',
					class: 'error'
				};
				this.showResult('操作失败: ' + error.message, 'error');
			} finally {
				this.uploading = false;
				this.currentUpload = '';
			}
		},

		async saveAllLogos() {
			if (Object.keys(this.uploadedLogos).length === 0) {
				this.showResult('请先上传至少一个logo', 'error');
				return;
			}

			try {
				this.uploading = true;
				
				// 构建更新数据
				const updates = Object.keys(this.uploadedLogos).map(name => ({
					name: name,
					logo: this.uploadedLogos[name]
				}));

				// 批量更新数据库
				const result = await updatePartnersLogos(updates);

				if (result.success) {
					const successCount = result.results.filter(r => r.success).length;
					this.showResult(`成功更新 ${successCount}/${result.total} 个合作伙伴logo`, 'success');
					
					// 刷新列表
					setTimeout(() => {
						this.loadPartners();
					}, 1500);
				} else {
					this.showResult('保存失败: ' + result.error, 'error');
				}
			} catch (error) {
				console.error('保存logo失败:', error);
				this.showResult('保存失败: ' + error.message, 'error');
			} finally {
				this.uploading = false;
			}
		},

		showResult(message, type) {
			this.resultMessage = message;
			this.resultClass = type;
			setTimeout(() => {
				this.resultMessage = '';
			}, 3000);
		},

		goBack() {
			uni.navigateBack();
		}
	}
};
</script>

<style scoped>
.upload-logos-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #0a0a0a 0%, #1a1a1a 100%);
	padding: 20px;
}

.header {
	margin-bottom: 24px;
}

.title {
	font-size: 24px;
	font-weight: 700;
	color: #F1F1F1;
	display: block;
	margin-bottom: 8px;
}

.subtitle {
	font-size: 14px;
	color: #9ca3af;
	display: block;
}

.partners-list {
	display: flex;
	flex-direction: column;
	gap: 16px;
	margin-bottom: 24px;
}

.partner-item {
	background: #121212;
	border-radius: 16px;
	padding: 16px;
	border: 1px solid rgba(255, 255, 255, 0.1);
}

.partner-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 12px;
}

.partner-name {
	font-size: 16px;
	font-weight: 600;
	color: #F1F1F1;
}

.partner-status {
	font-size: 12px;
	padding: 4px 8px;
	border-radius: 4px;
}

.partner-status.success {
	background: rgba(34, 197, 94, 0.2);
	color: #22c55e;
}

.partner-status.error {
	background: rgba(239, 68, 68, 0.2);
	color: #ef4444;
}

.partner-status.pending {
	background: rgba(251, 191, 36, 0.2);
	color: #fbbf24;
}

.logo-preview {
	width: 100%;
	height: 120px;
	background: rgba(255, 255, 255, 0.05);
	border-radius: 12px;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 12px;
	overflow: hidden;
}

.preview-image {
	max-width: 100%;
	max-height: 100%;
}

.placeholder {
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.placeholder-text {
	font-size: 14px;
	color: #6b7280;
}

.upload-btn {
	width: 100%;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: #ffffff;
	border: none;
	border-radius: 8px;
	padding: 12px;
	font-size: 14px;
	font-weight: 600;
}

.upload-btn:disabled {
	opacity: 0.5;
}

.actions {
	display: flex;
	flex-direction: column;
	gap: 12px;
	margin-top: 24px;
}

.save-btn {
	width: 100%;
	background: linear-gradient(135deg, #CCFF00 0%, #B547FF 100%);
	color: #000000;
	border: none;
	border-radius: 8px;
	padding: 16px;
	font-size: 16px;
	font-weight: 700;
}

.save-btn:disabled {
	opacity: 0.5;
}

.back-btn {
	width: 100%;
	background: rgba(255, 255, 255, 0.1);
	color: #F1F1F1;
	border: 1px solid rgba(255, 255, 255, 0.2);
	border-radius: 8px;
	padding: 16px;
	font-size: 16px;
	font-weight: 600;
}

.result-message {
	position: fixed;
	bottom: 100px;
	left: 50%;
	transform: translateX(-50%);
	padding: 12px 24px;
	border-radius: 8px;
	font-size: 14px;
	font-weight: 600;
	z-index: 1000;
}

.result-message.success {
	background: rgba(34, 197, 94, 0.9);
	color: #ffffff;
}

.result-message.error {
	background: rgba(239, 68, 68, 0.9);
	color: #ffffff;
}
</style>
