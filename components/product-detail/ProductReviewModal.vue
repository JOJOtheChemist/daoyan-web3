<template>
	<view>
		<!-- 遮罩层 -->
		<view 
			class="overlay" 
			:class="{ 'active': visible }" 
			@tap="handleClose"
		></view>
		
		<!-- 评价弹窗 -->
		<view 
			class="review-sheet" 
			:class="{ 'active': visible }"
		>
			<view class="sheet-handle"></view>
			<text class="sheet-title">评价该装备</text>
			
			<!-- 星级评分 -->
			<view class="star-rating-lg">
				<text 
					v-for="(star, index) in 5" 
					:key="index"
					class="star-lg" 
					:class="{ 'active': index < rating }"
					@tap="selectRating(index + 1)"
				>★</text>
			</view>
			<text class="rating-text">{{ ratingText }}</text>
			
			<!-- 快捷标签 -->
			<view class="tags-container">
				<text 
					v-for="(tag, index) in quickTags" 
					:key="index"
					class="quick-tag" 
					:class="{ 'selected': tag.selected }"
					@tap="toggleTag(index)"
				>{{ tag.text }}</text>
			</view>
			
			<!-- 文本输入 -->
			<view class="input-wrapper">
				<textarea 
					v-model="reviewText"
					class="review-textarea"
					placeholder="展开说说，使用体验如何？产品有何亮点与不足... (满50字送双倍积分)"
					maxlength="500"
					auto-height
				></textarea>
			</view>
			
			<!-- 图片上传 -->
			<text class="upload-title">上传图片 (可选)</text>
			<view class="upload-grid">
				<!-- 已上传的图片 -->
				<view 
					v-for="(img, index) in uploadedImages" 
					:key="index"
					class="upload-box upload-preview"
				>
					<image :src="img" class="preview-img" mode="aspectFill"></image>
					<view class="del-btn" @tap="removeImage(index)">×</view>
				</view>
				
				<!-- 添加按钮 -->
				<view 
					v-if="uploadedImages.length < 3"
					class="upload-box upload-add" 
					@tap="chooseImage"
				>
					<text class="add-icon">+</text>
					<text class="add-text">添加</text>
				</view>
			</view>
			
			<!-- 提交按钮 -->
			<button 
				class="submit-btn" 
				:class="{ 'submitting': isSubmitting }"
				@tap="submitReview"
			>
				<text v-if="!isSubmitting">发布评价</text>
				<text v-else-if="isSubmitting && !submitSuccess">发布中...</text>
				<text v-else>发布成功 +50积分</text>
			</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'ProductReviewModal',
	props: {
		visible: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			rating: 0,
			reviewText: '',
			quickTags: [
				{ text: '效率神器', selected: false },
				{ text: '易于上手', selected: false },
				{ text: '功能强大', selected: false },
				{ text: '设计精美', selected: false },
                { text: '性价比高', selected: false }
			],
			uploadedImages: [],
			isSubmitting: false,
			submitSuccess: false
		}
	},
	computed: {
		ratingText() {
			const texts = ['点击星星打分', '需要改进', '勉强及格', '还不错', '非常满意', '超级推荐']
			return texts[this.rating] || texts[0]
		}
	},
	methods: {
		handleClose() {
			if (!this.isSubmitting) {
				this.$emit('close')
			}
		},
		selectRating(val) {
			this.rating = val
			// 震动反馈
			uni.vibrateShort({
				success: () => {},
				fail: () => {}
			})
		},
		toggleTag(index) {
			this.quickTags[index].selected = !this.quickTags[index].selected
			// 震动反馈
			uni.vibrateShort({
				success: () => {},
				fail: () => {}
			})
		},
		chooseImage() {
			uni.chooseImage({
				count: 3 - this.uploadedImages.length,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					this.uploadedImages = [...this.uploadedImages, ...res.tempFilePaths]
				}
			})
		},
		removeImage(index) {
			this.uploadedImages.splice(index, 1)
		},
		submitReview() {
			if (this.isSubmitting) return
			
			// 验证
			if (this.rating === 0) {
				uni.showToast({
					title: '请先打分',
					icon: 'none'
				})
				return
			}
			
			// 提交动画
			this.isSubmitting = true
			
			// 1.5秒后关闭弹窗 (模拟网络延迟，实际提交逻辑在父组件)
            // 父组件负责具体API调用，这里只抛出事件
            setTimeout(() => {
                this.$emit('submit', {
                    rating: this.rating,
                    text: this.reviewText,
                    tags: this.quickTags.filter(t => t.selected).map(t => t.text),
                    images: this.uploadedImages
                })
            }, 500)
		},
        // 父组件调用此方法重置并关闭
        onSubmitSuccess() {
            this.submitSuccess = true
            uni.vibrateShort()
            
            setTimeout(() => {
                this.isSubmitting = false
                this.submitSuccess = false
                this.resetForm()
                this.handleClose()
            }, 1000)
        },
        onSubmitFail() {
            this.isSubmitting = false
        },
		resetForm() {
			this.rating = 0
			this.reviewText = ''
			this.quickTags.forEach(tag => tag.selected = false)
			this.uploadedImages = []
			this.isSubmitting = false
			this.submitSuccess = false
		}
	}
}
</script>

<style scoped>
/* 遮罩层 */
.overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.6);
	backdrop-filter: blur(8rpx);
	z-index: 998;
	opacity: 0;
	pointer-events: none;
	transition: opacity 0.3s;
}

.overlay.active {
	opacity: 1;
	pointer-events: auto;
}

/* 评价弹窗 */
.review-sheet {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	background: #FFFFFF;
	border-radius: 64rpx 64rpx 0 0;
	padding: 48rpx 48rpx 60rpx;
	z-index: 999;
	transform: translateY(100%);
	transition: transform 0.4s cubic-bezier(0.19, 1, 0.22, 1);
	max-height: 80vh;
	overflow-y: auto;
}

.review-sheet.active {
	transform: translateY(0);
}

.sheet-handle {
	width: 80rpx;
	height: 10rpx;
	background: #E5E7EB;
	border-radius: 20rpx;
	margin: 0 auto 40rpx;
}

.sheet-title {
	text-align: center;
	font-size: 32rpx;
	font-weight: 800;
	color: #1F2937;
	margin-bottom: 48rpx;
	display: block;
}

/* 星级评分 */
.star-rating-lg {
	display: flex;
	justify-content: center;
	gap: 24rpx;
	margin-bottom: 40rpx;
}

.star-lg {
	font-size: 64rpx;
	color: #E5E7EB;
	cursor: pointer;
	transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.star-lg.active {
	color: #F59E0B;
}

.rating-text {
	text-align: center;
	font-size: 24rpx;
	color: #6B7280;
	margin-top: -20rpx;
	margin-bottom: 48rpx;
	font-weight: 600;
	display: block;
}

/* 快捷标签 */
.tags-container {
	display: flex;
	flex-wrap: wrap;
	gap: 20rpx;
	margin-bottom: 40rpx;
	justify-content: center;
}

.quick-tag {
	font-size: 22rpx;
	padding: 12rpx 28rpx;
	border-radius: 198rpx;
	background: #F9FAFB;
	color: #6B7280;
	border: 1px solid #F3F4F6;
	transition: all 0.2s;
}

.quick-tag.selected {
	background: #F3E8FF;
	color: #6C5DD3;
	border-color: rgba(108, 93, 211, 0.3);
	font-weight: 700;
}

/* 文本输入 */
.input-wrapper {
	background: #F9FAFB;
	border-radius: 32rpx;
	padding: 32rpx;
	margin-bottom: 40rpx;
	border: 1px solid transparent;
	transition: border 0.2s;
}

.review-textarea {
	width: 100%;
	border: none;
	background: transparent;
	font-size: 28rpx;
	line-height: 1.5;
	color: #1F2937;
	min-height: 160rpx;
}

/* 图片上传 */
.upload-title {
	font-size: 24rpx;
	font-weight: 700;
	margin-bottom: 20rpx;
	display: block;
}

.upload-grid {
	display: flex;
	gap: 20rpx;
	flex-wrap: wrap;
	margin-bottom: 40rpx;
}

.upload-box {
	width: 140rpx;
	height: 140rpx;
	border-radius: 24rpx;
	overflow: hidden;
	position: relative;
}

.upload-add {
	border: 4rpx dashed #E5E7EB;
	background: #fff;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	color: #9CA3AF;
}

.add-icon {
	font-size: 48rpx;
	line-height: 1;
	margin-bottom: 4rpx;
}

.add-text {
	font-size: 18rpx;
}

.upload-preview {
	background: #eee;
}

.preview-img {
	width: 100%;
	height: 100%;
}

.del-btn {
	position: absolute;
	top: 4rpx;
	right: 4rpx;
	width: 32rpx;
	height: 32rpx;
	background: rgba(0, 0, 0, 0.6);
	border-radius: 50%;
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 20rpx;
}

/* 提交按钮 */
.submit-btn {
	width: 100%;
	margin-top: 48rpx;
	background: #1F2937;
	color: #C4F82B;
	border: none;
	padding: 28rpx;
	border-radius: 32rpx;
	font-size: 32rpx;
	font-weight: 800;
	box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.1);
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 16rpx;
	transition: all 0.2s;
}

.submit-btn::after {
	border: none;
}

.submit-btn.submitting {
	opacity: 0.8;
}

.submit-icon {
	font-size: 36rpx;
}
</style>
