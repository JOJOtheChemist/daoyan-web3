<template>
	<view class="co-creation-page">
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
			<view class="header-title">共创合作</view>
		</view>
		
		<!-- 内容区域 -->
		<scroll-view scroll-y class="content-scroll" :enhanced="true" :show-scrollbar="false">
			<view class="content">
				<view class="intro-section">
					<view class="intro-icon">✨</view>
					<view class="intro-title">携手JOJO，共创未来</view>
					<view class="intro-desc">超级个体 & 垂类AI智能体全栈开发者<br/>如果您有好的想法、资源或技术需求，欢迎共创！</view>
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
								placeholder="手机号/微信号/邮箱"
								placeholder-class="input-placeholder"
							/>
						</view>
					</view>
					
					<!-- 想法描述 - 自然语言 -->
					<view class="form-group">
						<view class="form-label">
							想法描述 (自然语言版本) <text class="required">*</text>
						</view>
						<view class="input-container">
							<textarea 
								class="form-textarea" 
								v-model="formData.ideaRaw" 
								placeholder="请用您最直白的语言描述：想做什么？解决什么痛点？"
								placeholder-class="input-placeholder"
								maxlength="1000"
								auto-height
								:cursor-spacing="100"
							/>
							<view class="char-count">{{ formData.ideaRaw.length }}/1000</view>
						</view>
					</view>

					<!-- 想法描述 - AI转写版 (手动粘贴) -->
					<view class="form-group">
						<view class="form-label ai-label">
							<text class="ai-icon">🤖</text>
							想法描述 (AI/豆包转写优化后的版本)
							<text class="ai-badge">建议粘贴</text>
						</view>
						<view class="input-container ai-version-box">
							<textarea 
								class="form-textarea ai-textarea-final" 
								v-model="formData.ideaAi" 
								placeholder="请将您在对话 AI (如豆包、Claude) 中梳理好的专业需求描述粘贴在这里，以降低后续沟通成本..."
								placeholder-class="input-placeholder"
								maxlength="2000"
								auto-height
								:cursor-spacing="100"
							/>
						</view>
						<view class="form-tips">您可以先用自然语言跟 AI 沟通，再将其整理后的专业表达粘贴于此</view>
					</view>
					
					<!-- 图片提交 -->
					<view class="form-group">
						<view class="form-label">相关图片 / 资源证明</view>
						<view class="form-tips-label">支持：产品原型图、资源实力凭证、过往案例截图等</view>
						<view class="image-uploader">
							<view class="image-list">
								<view class="image-item" v-for="(img, index) in formData.images" :key="index">
									<image :src="img" mode="aspectFill" @click="previewImage(index)"></image>
									<view class="delete-btn" @click.stop="removeImage(index)">×</view>
								</view>
								<view class="upload-btn" v-if="formData.images.length < 6" @click="chooseImage">
									<text class="plus">+</text>
									<text class="upload-txt">上传证明</text>
								</view>
							</view>
						</view>
					</view>
					
					<!-- 资源情况 -->
					<view class="form-group">
						<view class="form-label">您拥有的资源</view>
						<view class="input-container">
							<textarea 
								class="form-textarea" 
								v-model="formData.resources" 
								placeholder="行业经验、技术能力、资金、人脉等补充资源"
								placeholder-class="input-placeholder"
								maxlength="500"
								auto-height
							/>
						</view>
					</view>
					
					<!-- 时间周期 -->
					<view class="form-group">
						<view class="form-label">期望合作时间</view>
						<picker mode="selector" :range="timeRanges" @change="onTimeChange">
							<view class="picker-input" :class="{ 'has-val': formData.timeRange }">
								{{ formData.timeRange || '请选择期望的合作时间' }}
								<text class="arrow">▼</text>
							</view>
						</picker>
					</view>
				</view>
				
				<!-- 提交按钮 -->
				<view class="submit-section">
					<button class="submit-btn" :disabled="!isFormValid" @click="handleSubmit">
						<text class="submit-text">确认提交共创申请</text>
					</button>
					<view class="tips">提交后，JOJO 将结合您的 AI 描述文档进行初步技术评估</view>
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
					ideaRaw: '',
					ideaAi: '',
					resources: '',
					timeRange: '',
					images: []
				},
				timeRanges: ['立即开始', '1个月内', '3个月内', '半年内', '待定'],
			}
		},
		computed: {
			isFormValid() {
				return this.formData.name.trim() !== '' && 
					   this.formData.contact.trim() !== '' && 
					   this.formData.ideaRaw.trim() !== ''
			}
		},
		methods: {
			goBack() {
				uni.navigateBack()
			},
			onTimeChange(e) {
				this.formData.timeRange = this.timeRanges[e.detail.value]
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
				coCreation.submitCoCreationApp({
					contact_name: this.formData.name,
					contact_info: this.formData.contact,
					description_raw: this.formData.ideaRaw,
					description_ai: this.formData.ideaAi,
					resources: this.formData.resources,
					time_range: this.formData.timeRange,
					images: this.formData.images
				}).then(res => {
					uni.hideLoading();
					if (res.code === 0) {
						uni.showModal({
							title: '申请已立项',
							content: 'JOJO 已收到您的申请及文档，我们将尽快答复。',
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
	.co-creation-page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		width: 100vw;
		background-color: #050505;
		overflow: hidden;
		box-sizing: border-box;
	}

	.content-scroll {
		flex: 1;
		width: 100%;
		overflow: hidden;
	}
	
	.content {
		padding: 0 32rpx 100rpx;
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
	
	.bg-orb-1 { background: #CCFF00; top: 5%; right: -250rpx; }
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
	
	.back-icon { font-size: 40rpx; color: #CCFF00; }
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
	.intro-title { font-size: 40rpx; font-weight: 800; color: #CCFF00; margin-bottom: 16rpx; }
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

	/* 修复：显著增加高度和居中感 */
	.form-input {
		width: 100%;
		height: 112rpx; /* 再次增加高度 */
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

	/* AI 粘贴版样式 */
	.ai-label { color: #CCFF00; }
	.ai-icon { margin-right: 12rpx; }
	.ai-badge { font-size: 20rpx; background: #CCFF00; color: #000; padding: 4rpx 12rpx; border-radius: 8rpx; margin-left: 16rpx; font-weight: 800; }

	.ai-version-box {
		background: rgba(204, 255, 0, 0.03);
		border: 1rpx dashed rgba(204, 255, 0, 0.4);
		border-radius: 28rpx;
	}

	.ai-textarea-final {
		border: none !important;
		background: transparent !important;
		min-height: 240rpx;
	}

	.form-tips { font-size: 24rpx; color: rgba(204, 255, 0, 0.5); margin-top: 20rpx; line-height: 1.5; }
	.form-tips-label { font-size: 26rpx; color: rgba(255, 255, 255, 0.35); margin-bottom: 28rpx; margin-top: -16rpx; }

	/* 图片上传器 */
	.image-list { display: flex; flex-wrap: wrap; gap: 24rpx; }
	.image-item, .upload-btn { width: calc((100% - 48rpx) / 3); aspect-ratio: 1; border-radius: 20rpx; overflow: hidden; position: relative; }
	.image-item image { width: 100%; height: 100%; }
	.delete-btn { position: absolute; top: 0; right: 0; width: 48rpx; height: 48rpx; background: rgba(0,0,0,0.8); color: #FFF; display: flex; align-items: center; justify-content: center; font-size: 40rpx; border-bottom-left-radius: 20rpx; }
	.upload-btn { border: 2rpx dashed rgba(255, 255, 255, 0.1); display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(255, 255, 255, 0.02); }
	.plus { font-size: 64rpx; color: rgba(255, 255, 255, 0.1); margin-bottom: 8rpx; }
	.upload-txt { font-size: 22rpx; color: rgba(255, 255, 255, 0.15); }

	/* Picker 样式 */
	.picker-input {
		width: 100%; height: 112rpx; padding: 0 36rpx;
		background: rgba(255, 255, 255, 0.05);
		border: 1rpx solid rgba(255, 255, 255, 0.1);
		border-radius: 24rpx;
		display: flex; justify-content: space-between; align-items: center; color: rgba(255, 255, 255, 0.25); font-size: 30rpx;
	}
	.picker-input.has-val { color: #FFF; }
	.arrow { font-size: 24rpx; opacity: 0.2; }

	/* 提交 */
	.submit-section { margin-top: 80rpx; width: 100%; }
	.submit-btn {
		width: 100%; height: 112rpx;
		background: linear-gradient(135deg, #CCFF00 0%, #A3D400 100%);
		border-radius: 56rpx;
		display: flex; align-items: center; justify-content: center;
		box-shadow: 0 16rpx 40rpx rgba(204, 255, 0, 0.3);
	}
	.submit-btn[disabled] { opacity: 0.3; box-shadow: none; }
	.submit-text { font-size: 34rpx; font-weight: 800; color: #000; }
	.tips { text-align: center; font-size: 24rpx; color: rgba(255, 255, 255, 0.3); margin-top: 32rpx; }
</style>
