<template>
	<view class="image-uploader-wrap">
		<view class="form-label">{{ label }} <text v-if="required" class="required">*</text></view>
		<view v-if="tips" class="form-tips-label">{{ tips }}</view>
		
		<view class="image-uploader">
			<view :class="['upload-btn', sizeClass]" v-if="!value" @click="handleChoose">
				<view class="plus-icon">+</view>
				<text class="upload-txt">{{ uploadText }}</text>
			</view>
			<view :class="['image-preview', sizeClass]" v-else>
				<image :src="value" mode="aspectFill" @click="handlePreview"></image>
				<view class="delete-btn" @click.stop="handleRemove">×</view>
			</view>
		</view>
	</view>
</template>

<script>
import { uploadImage } from '@/composables/useFileUpload.js'

export default {
	name: 'ImageUploader',
	props: {
		value: { type: String, default: '' },
		label: { type: String, required: true },
		uploadText: { type: String, default: '上传图片' },
		tips: { type: String, default: '' },
		required: { type: Boolean, default: false },
		cloudPathPrefix: { type: String, required: true },
		square: { type: Boolean, default: false } // Logo使用正方形
	},
	computed: {
		sizeClass() {
			return this.square ? 'square-size' : '';
		}
	},
	methods: {
		async handleChoose() {
			try {
				const fileID = await uploadImage(
					`${this.cloudPathPrefix}/${Date.now()}-${Math.floor(Math.random()*1000)}.jpg`
				);
				this.$emit('input', fileID);
			} catch (e) {
				console.error('图片选择失败:', e);
			}
		},
		handleRemove() {
			this.$emit('input', '');
		},
		handlePreview() {
			if (this.value) {
				uni.previewImage({
					urls: [this.value]
				});
			}
		}
	}
}
</script>

<style scoped>
.image-uploader-wrap { margin-bottom: 56rpx; }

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

.image-uploader { width: 100%; }

.upload-btn {
	width: 240rpx; height: 160rpx;
	border: 1rpx dashed rgba(255, 255, 255, 0.2);
	background: rgba(255, 255, 255, 0.02);
	border-radius: 20rpx;
	display: flex; flex-direction: column; align-items: center; justify-content: center;
	transition: all 0.3s;
}
.upload-btn.square-size { width: 160rpx; height: 160rpx; }

.plus-icon { font-size: 40rpx; color: rgba(255, 255, 255, 0.3); font-weight: 300; }
.upload-txt { font-size: 20rpx; color: rgba(255, 255, 255, 0.4); margin-top: 4rpx; }

.image-preview { width: 240rpx; height: 160rpx; border-radius: 20rpx; overflow: hidden; position: relative; }
.image-preview.square-size { width: 160rpx; height: 160rpx; }
.image-preview image { width: 100%; height: 100%; }

.delete-btn { 
	position: absolute; top: 0; right: 0; 
	width: 44rpx; height: 44rpx; 
	background: rgba(0,0,0,0.6); 
	display: flex; align-items: center; justify-content: center; 
	font-size: 32rpx; border-bottom-left-radius: 12rpx; color: #FFF; 
}
</style>
