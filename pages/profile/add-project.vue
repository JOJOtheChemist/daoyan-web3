<template>
	<view class="add-project-page">
		<!-- 背景装饰 -->
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
		</view>
		
		<!-- 头部 -->
		<view class="header">
			<view class="back-btn" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<view class="header-title">添加主理项目</view>
		</view>
		
		<!-- 内容区域 -->
		<scroll-view scroll-y class="content-scroll" :enhanced="true" :show-scrollbar="false">
			<view class="content">
				<view class="intro-section">
					<view class="intro-title">发布您的 AI 产品</view>
					<view class="intro-desc">填报您的项目信息，直达资方与合作伙伴<br/>审核通过后将展示在 AI 产品库中</view>
				</view>
				
				<view class="form-section">
					<!-- 基本信息 -->
					<BasicInfoForm 
						:name.sync="formData.name"
						:introduction.sync="formData.introduction"
						:description.sync="formData.description"
					/>
					
					<!-- 核心特性 -->
					<FeaturesForm :features.sync="formData.features" />
					
					<!-- 标签选择 -->
					<TagsSelector :selectedTags.sync="formData.tags" />
					
					<!-- 封面图 -->
					<ImageUploader 
						v-model="formData.cover_image"
						label="产品封面"
						uploadText="上传封面"
						tips="建议尺寸 16:9，JPG/PNG 格式，自动压缩"
						cloudPathPrefix="product-covers"
						:required="true"
					/>
					
					<!-- Logo -->
					<ImageUploader 
						v-model="formData.logo_image"
						label="产品Logo (可选)"
						uploadText="上传Logo"
						tips="建议尺寸 1:1，JPG/PNG 格式，自动压缩"
						cloudPathPrefix="product-logos"
						:square="true"
					/>
					
					<!-- BP文件 -->
					<FileUploader 
						:fileUrl.sync="formData.bp_file_url"
						:fileName.sync="formData.bp_file_name"
						label="BP 文件 / 产品介绍 (可选)"
						tips="支持 PDF 格式，最大 15MB"
					/>

					<!-- 主创团队管理 -->
					<CreatorManager v-model="formData.founders" />
				</view>
				
				<!-- 提交按钮 -->
				<view class="submit-section">
					<button class="submit-btn" :disabled="!isFormValid" @click="handleSubmit">
						<text class="submit-text">提交申请并展示</text>
					</button>
					<view class="tips">提交后将进入审核流，预计 1-2 个工作日内完成审核</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
import BasicInfoForm from '@/components/project-form/BasicInfoForm.vue'
import FeaturesForm from '@/components/project-form/FeaturesForm.vue'
import TagsSelector from '@/components/project-form/TagsSelector.vue'
import ImageUploader from '@/components/project-form/ImageUploader.vue'
import FileUploader from '@/components/project-form/FileUploader.vue'
import CreatorManager from '@/components/project-form/CreatorManager.vue'

export default {
	components: {
		BasicInfoForm,
		FeaturesForm,
		TagsSelector,
		ImageUploader,
		FileUploader,
		CreatorManager
	},
	data() {
		return {
			formData: {
				name: '',
				introduction: '',
				description: '',
				tags: [],
				cover_image: '',
				logo_image: '',
				bp_file_url: '',
				bp_file_name: '',
				bp_file_url: '',
				bp_file_name: '',
				features: [],
				founders: []
			},
			isSubmitting: false
		}
	},
	computed: {
		isFormValid() {
			return this.formData.name.trim() !== '' && 
				   this.formData.introduction.trim() !== '' && 
				   this.formData.description.trim() !== '' &&
				   this.formData.tags.length > 0 &&
				   this.formData.cover_image !== '' &&
				   !this.isSubmitting;
		}
	},
	methods: {
		goBack() {
			uni.navigateBack()
		},
		
		async handleSubmit() {
			if (!this.isFormValid) return;
			
			this.isSubmitting = true;
			uni.showLoading({ title: '提交中...', mask: true });
			
			try {
				// 调用云对象提交产品
				// 调用云对象提交产品
				const appMain = uniCloud.importObject('app-main');
				// Convert founders object list to ID list for backend storage
				const submitData = {
					...this.formData,
					founders: this.formData.founders.map(f => f._id)
				};
				const res = await appMain.addProduct(submitData);
				
				uni.hideLoading();
				
				if (res.code === 0) {
					uni.showModal({
						title: '提交成功',
						content: '您的产品已提交审核，请耐心等待。',
						showCancel: false,
						success: () => {
							uni.navigateBack();
						}
					});
				} else {
					uni.showModal({
						title: '提交失败',
						content: res.message || '请检查网络重试',
						showCancel: false
					});
				}
			} catch (err) {
				uni.hideLoading();
				console.error('提交产品失败:', err);
				uni.showModal({
					title: '提交失败',
					content: err.message || '请检查网络连接后重试',
					showCancel: false
				});
			} finally {
				this.isSubmitting = false;
			}
		}
	}
}
</script>

<style>
page {
	background-color: #050505;
	height: 100vh;
}
</style>

<style scoped>
.add-project-page {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background-color: #050505;
	color: #FFF;
}

.content-scroll {
	flex: 1;
}

.content {
	padding: 0 32rpx 100rpx;
}

.fixed-bg {
	position: fixed;
	top: 0; left: 0; right: 0; bottom: 0;
	z-index: 0;
	pointer-events: none;
}

.bg-orb {
	position: absolute;
	width: 600rpx; height: 600rpx;
	border-radius: 50%;
	filter: blur(150rpx);
	opacity: 0.1;
}

.bg-orb-1 { background: #F9C830; top: 5%; right: -250rpx; }
.bg-orb-2 { background: #3A41C6; bottom: 10%; left: -300rpx; }

.header {
	position: relative; z-index: 10;
	display: flex; align-items: center;
	padding: 30rpx 32rpx;
	background: rgba(10, 10, 10, 0.9);
	backdrop-filter: blur(30rpx);
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);
}

.back-btn {
	width: 72rpx; height: 72rpx;
	display: flex; align-items: center; justify-content: center;
	background: rgba(255, 255, 255, 0.05);
	border-radius: 50%;
}

.back-icon { font-size: 40rpx; color: #F9C830; }
.header-title { flex: 1; text-align: center; font-size: 34rpx; font-weight: 700; color: #FFF; margin-right: 72rpx; }

.intro-section {
	margin-top: 40rpx;
	padding: 44rpx 32rpx;
	background: rgba(255, 255, 255, 0.02);
	border: 1rpx solid rgba(204, 255, 0, 0.1);
	border-radius: 40rpx;
	text-align: center;
}

.intro-title { font-size: 36rpx; font-weight: 800; color: #F9C830; margin-bottom: 12rpx; }
.intro-desc { font-size: 24rpx; color: rgba(255, 255, 255, 0.4); line-height: 1.6; }

.form-section { margin-top: 56rpx; }

.submit-section { margin-top: 60rpx; }
.submit-btn {
	width: 100%; height: 100rpx;
	background: #F9C830;
	border-radius: 50rpx;
	display: flex; align-items: center; justify-content: center;
	box-shadow: 0 10rpx 30rpx rgba(204, 255, 0, 0.2);
}
.submit-btn[disabled] { opacity: 0.5; box-shadow: none; }
.submit-text { color: #000; font-size: 32rpx; font-weight: 700; }
.tips { text-align: center; font-size: 22rpx; color: rgba(255, 255, 255, 0.3); margin-top: 30rpx; line-height: 1.5; }
</style>
