<template>
	<view class="mentor-application-page">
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
			<view class="header-title">特聘导师申请</view>
		</view>
		
		<!-- 内容区域 -->
		<scroll-view scroll-y class="content-scroll" :enhanced="true" :show-scrollbar="false">
			<view class="content">
				<view class="intro-section">
					<view class="intro-icon">🎓</view>
					<view class="intro-title">成为共建导师</view>
					<view class="intro-desc">如果您在特定领域拥有资深背景、成功创业经验或独特的行业洞察，欢迎申请成为"道衍Web3"特聘专家导师。</view>
				</view>
				
				<view class="form-section">
					<!-- 基本信息 -->
					<view class="form-group">
						<view class="form-label">您的姓名 <text class="required">*</text></view>
						<view class="input-container">
							<input 
								class="form-input" 
								v-model="formData.name" 
								placeholder="请输入您的姓名"
								placeholder-class="input-placeholder"
							/>
						</view>
					</view>
					
					<view class="form-group">
						<view class="form-label">联系方式 <text class="required">*</text></view>
						<view class="input-container">
							<input 
								class="form-input" 
								v-model="formData.contact" 
								placeholder="手机号/微信号"
								placeholder-class="input-placeholder"
							/>
						</view>
					</view>
					<view class="form-group">
						<view class="form-label">擅长领域/行业 <text class="required">*</text></view>
						<view class="input-container">
							<input 
								class="form-input" 
								v-model="formData.expertise" 
								placeholder="例如：AI算力、品牌出海、投融资等"
								placeholder-class="input-placeholder"
							/>
						</view>
					</view>
					
					<!-- 个人简介 -->
					<view class="form-group">
						<view class="form-label">个人简介/主要成就 <text class="required">*</text></view>
						<view class="input-container">
							<textarea 
								class="form-textarea" 
								v-model="formData.bio" 
								placeholder="请简要介绍您的职业背景、代表性项目或核心成就..."
								placeholder-class="input-placeholder"
								maxlength="500"
								auto-height
								:cursor-spacing="100"
							/>
							<view class="char-count">{{ formData.bio.length }}/500</view>
						</view>
					</view>
					<!-- 申请初衷 -->
					<view class="form-group">
						<view class="form-label">申请初衷与能提供的价值</view>
						<view class="input-container">
							<textarea 
								class="form-textarea" 
								v-model="formData.motivation" 
								placeholder="请分享您为何想加入我们，以及您可以为星球成员提供哪些核心价值（可选）"
								placeholder-class="input-placeholder"
								maxlength="1000"
								auto-height
								:cursor-spacing="100"
							/>
							<view class="char-count">{{ formData.motivation.length }}/1000</view>
						</view>
					</view>
					
					<!-- 图片提交 -->
					<view class="form-group">
						<view class="form-label">相关证明/背书材料</view>
						<view class="form-tips-label">可以上传：个人名片、过往演讲照片、荣誉证书、媒体报道截图等</view>
						<view class="image-uploader">
							<view class="image-list">
								<view class="image-item" v-for="(img, index) in formData.images" :key="index">
									<image :src="img" mode="aspectFill" @click="previewImage(index)"></image>
									<view class="delete-btn" @click.stop="removeImage(index)">×</view>
								</view>
								<view class="upload-btn" v-if="formData.images.length < 6" @click="chooseImage">
									<text class="plus">+</text>
									<text class="upload-txt">上传图片</text>
								</view>
							</view>
						</view>
					</view>
				</view>
				
				<!-- 提交按钮 -->
				<view class="submit-section">
					<button class="submit-btn" :disabled="!isFormValid" @click="handleSubmit">
						<text class="submit-text">确认提交申请</text>
					</button>
					<view class="tips">提交后，我们将在 2 个工作日内进行初步审核并取得联系</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>
<script>
	export default {
		data() {
			return {
				formData: {
					name: '',
					contact: '',
					expertise: '',
					bio: '',
					motivation: '',
					images: []
				}
			}
		},
		computed: {
			isFormValid() {
				return this.formData.name.trim() !== '' && 
					   this.formData.contact.trim() !== '' && 
					   this.formData.expertise.trim() !== '' &&
					   this.formData.bio.trim() !== ''
			}
		},
		methods: {
			goBack() {
				uni.navigateBack()
			},
			
			// 图片相关
			chooseImage() {
				uni.chooseImage({
					count: 6 - this.formData.images.length,
					sizeType: ['compressed'],
					success: (res) => {
						this.formData.images = [...this.formData.images, ...res.tempFilePaths];
					}
				});
			},
			removeImage(index) {
				this.formData.images.splice(index, 1);
			},
			previewImage(index) {
				uni.previewImage({
					urls: this.formData.images,
					current: index
				});
			},
			handleSubmit() {
				if (!this.isFormValid) return;
				
				uni.showLoading({ title: '提交中...' });
				
				// 调用云对象提交申请
				const coCreation = uniCloud.importObject('co-creation');
				coCreation.submitMentorApp({
					name: this.formData.name,
					contact: this.formData.contact,
					expertise: this.formData.expertise,
					bio: this.formData.bio,
					motivation: this.formData.motivation,
					images: this.formData.images
				}).then(res => {
					uni.hideLoading();
					if (res.code === 0) {
						uni.showModal({
							title: '申请已提交',
							content: '感谢您的关注！我们将尽快完成评估并与您联系。',
							showCancel: false,
							success: () => {
								uni.navigateBack();
							}
						});
					} else {
						uni.showModal({
							title: '提交失败',
							content: res.message || '请稍后重试',
							showCancel: false
						});
					}
				}).catch(err => {
					uni.hideLoading();
					uni.showModal({
						title: '提交失败',
						content: err.message || '网络错误，请检查网络连接',
						showCancel: false
					});
				});
			}
		}
	}
</script>
<style>
	page {
		background-color: #050505;
		height: 100vh;
		width: 100vw;
		overflow: hidden;
	}
</style>
<style scoped>
	.mentor-application-page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		width: 100vw;
		background-color: #050505;
		overflow: hidden;
		box-sizing: border-box;
		position: relative;
	}
	.content-scroll {
		flex: 1;
		width: 100%;
		overflow: hidden;
	}
	
	.content {
		padding: 0 32rpx 120rpx;
		width: 100%;
		box-sizing: border-box;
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
	
	.bg-orb-1 { background: var(--brand-color); top: 10%; right: -250rpx; }
	.bg-orb-2 { background: #3A41C6; bottom: 20%; left: -300rpx; }
	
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
	
	.back-icon { font-size: 40rpx; color: var(--brand-color); }
	.header-title { flex: 1; text-align: center; font-size: 34rpx; font-weight: 700; color: #FFF; margin-right: 72rpx; }
	
	.intro-section {
		margin-top: 40rpx;
		padding: 44rpx 32rpx;
		background: rgba(255, 255, 255, 0.02);
		border: 1rpx solid rgba(204, 255, 0, 0.15);
		border-radius: 40rpx;
		text-align: center;
	}
	
	.intro-icon { font-size: 64rpx; margin-bottom: 20rpx; }
	.intro-title { font-size: 40rpx; font-weight: 800; color: var(--brand-color); margin-bottom: 16rpx; }
	.intro-desc { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); line-height: 1.7; }
	
	.form-section { margin-top: 56rpx; }
	.form-group { margin-bottom: 56rpx; width: 100%; box-sizing: border-box; }
	
	.form-label {
		font-size: 30rpx;
		color: #FFF;
		margin-bottom: 24rpx;
		font-weight: 700;
		display: flex;
		align-items: center;
	}
	
	.required { color: #FF4D4D; margin-left: 10rpx; }
	
	.input-container { width: 100%; box-sizing: border-box; position: relative; }
	.form-input {
		width: 100%;
		height: 112rpx;
		padding: 0 36rpx;
		background: rgba(255, 255, 255, 0.05);
		border: 1rpx solid rgba(255, 255, 255, 0.1);
		border-radius: 24rpx;
		color: #F1F1F1;
		font-size: 32rpx;
		box-sizing: border-box;
		display: flex;
		align-items: center;
	}
	.form-textarea {
		width: 100%;
		min-height: 200rpx;
		padding: 36rpx;
		background: rgba(255, 255, 255, 0.05);
		border: 1rpx solid rgba(255, 255, 255, 0.1);
		border-radius: 24rpx;
		color: #F1F1F1;
		font-size: 30rpx;
		line-height: 1.6;
		box-sizing: border-box;
		display: block;
	}
	.char-count { position: absolute; right: 28rpx; bottom: 24rpx; font-size: 22rpx; color: rgba(255, 255, 255, 0.25); }
	.form-tips-label { font-size: 26rpx; color: rgba(255, 255, 255, 0.35); margin-bottom: 28rpx; margin-top: -16rpx; }
	/* 图片上传器 */
	.image-list { display: flex; flex-wrap: wrap; gap: 24rpx; }
	.image-item, .upload-btn { width: calc((100% - 48rpx) / 3); aspect-ratio: 1; border-radius: 20rpx; overflow: hidden; position: relative; }
	.image-item image { width: 100%; height: 100%; }
	.delete-btn { position: absolute; top: 0; right: 0; width: 48rpx; height: 48rpx; background: rgba(0,0,0,0.8); color: #FFF; display: flex; align-items: center; justify-content: center; font-size: 40rpx; border-bottom-left-radius: 20rpx; }
	.upload-btn { border: 2rpx dashed rgba(255, 255, 255, 0.1); display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(255, 255, 255, 0.02); }
	.plus { font-size: 64rpx; color: rgba(255, 255, 255, 0.1); margin-bottom: 8rpx; }
	.upload-txt { font-size: 22rpx; color: rgba(255, 255, 255, 0.15); }
	/* 提交 */
	.submit-section { margin-top: 80rpx; width: 100%; }
	.submit-btn {
		width: 100%; height: 112rpx;
		background: linear-gradient(135deg, var(--brand-color) 0%, #F9C830 100%);
		border-radius: 56rpx;
		display: flex; align-items: center; justify-content: center;
		box-shadow: 0 16rpx 40rpx rgba(204, 255, 0, 0.3);
		margin-bottom: 20rpx;
	}
	.submit-btn[disabled] { opacity: 0.3; box-shadow: none; }
	.submit-text { font-size: 34rpx; font-weight: 800; color: #000; }
	.tips { text-align: center; font-size: 24rpx; color: rgba(255, 255, 255, 0.3); margin-top: 32rpx; }
</style>
