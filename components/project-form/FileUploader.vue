<template>
	<view class="file-uploader-wrap">
		<view class="form-label">{{ label }} <text v-if="required" class="required">*</text></view>
		<view v-if="tips" class="form-tips-label">{{ tips }}</view>
		
		<view class="file-uploader">
			<view class="upload-btn file-btn" v-if="!fileName" @click="handleChoose">
				<text class="upload-txt">选择 PDF 文件</text>
			</view>
			<view class="file-info" v-else>
				<view class="file-icon-box">PDF</view>
				<text class="file-name">{{ fileName }}</text>
				<view class="remove-file" @click="handleRemove">删除</view>
			</view>
		</view>
	</view>
</template>

<script>
import { chooseBPFile } from '@/composables/useFileUpload.js'

export default {
	name: 'FileUploader',
	props: {
		fileUrl: { type: String, default: '' },
		fileName: { type: String, default: '' },
		label: { type: String, default: 'BP 文件' },
		tips: { type: String, default: '' },
		required: { type: Boolean, default: false }
	},
	data() {
		return {
			uploading: false,
			uploadProgress: 0
		}
	},
	methods: {
		async handleChoose() {
			if (this.uploading) {
				uni.showToast({ title: '正在上传中...', icon: 'none' })
				return
			}

			try {
				this.uploading = true
				console.log('[FileUploader] 开始选择并上传BP文件...')
				
				const result = await chooseBPFile()
				
				console.log('[FileUploader] 上传成功:', result)
				
				// 验证返回的数据
				if (!result || !result.fileID) {
					throw new Error('上传失败：未获取到文件ID')
				}
				
				this.$emit('update:fileUrl', result.fileID)
				this.$emit('update:fileName', result.fileName)
				
				uni.showToast({ 
					title: '文件已上传到云存储', 
					icon: 'success',
					duration: 2000
				})
			} catch (e) {
				console.error('[FileUploader] 文件上传失败:', e)
				
				// 显示详细错误信息
				const errorMsg = e.message || '未知错误'
				uni.showModal({
					title: '上传失败',
					content: `错误信息：${errorMsg}\n\n请检查：\n1. 网络连接是否正常\n2. 文件大小是否超过15MB\n3. 文件格式是否为PDF`,
					showCancel: false
				})
			} finally {
				this.uploading = false
			}
		},
		handleRemove() {
			uni.showModal({
				title: '确认删除',
				content: '确定要删除已上传的文件吗？',
				success: (res) => {
					if (res.confirm) {
						this.$emit('update:fileUrl', '')
						this.$emit('update:fileName', '')
						uni.showToast({ title: '已删除', icon: 'success' })
					}
				}
			})
		}
	}
}
</script>

<style scoped>
.file-uploader-wrap { margin-bottom: 56rpx; }

.form-label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.9);
	margin-bottom: 24rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
}
.required { color: #FF4D4D; margin-left: 8rpx; }
.form-tips-label { font-size: 22rpx; color: rgba(255, 255, 255, 0.3); margin-bottom: 20rpx; margin-top: -12rpx; }

.file-uploader { width: 100%; }

.file-btn { 
	width: 100%; height: 100rpx; 
	display: flex; align-items: center; justify-content: center;
	border: 1rpx solid rgba(204, 255, 0, 0.2); 
	background: rgba(204, 255, 0, 0.05);
	border-radius: 20rpx;
}

.file-info {
	padding: 24rpx 32rpx;
	background: rgba(255, 255, 255, 0.04);
	border: 1rpx solid rgba(255, 255, 255, 0.1);
	border-radius: 20rpx;
	display: flex; justify-content: space-between; align-items: center;
}

.file-icon-box {
	padding: 2rpx 8rpx;
	background: #F9C830;
	color: #000;
	font-size: 18rpx;
	font-weight: 800;
	border-radius: 4rpx;
	margin-right: 16rpx;
}

.file-name { 
	font-size: 26rpx; color: rgba(255, 255, 255, 0.8); 
	flex: 1; margin-right: 20rpx; 
	overflow: hidden; text-overflow: ellipsis; white-space: nowrap; 
}

.remove-file { font-size: 24rpx; color: #FF4D4D; }
.upload-txt { font-size: 26rpx; color: rgba(255, 255, 255, 0.7); }
</style>
