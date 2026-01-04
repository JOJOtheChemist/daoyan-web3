<template>
	<view class="basic-info-form">
		<view class="form-group">
			<view class="form-label">产品名称 <text class="required">*</text></view>
			<view class="input-container">
				<input 
					class="form-input" 
					:value="name" 
					@input="$emit('update:name', $event.detail.value)"
					placeholder="产品/项目名称"
					placeholder-class="input-placeholder"
				/>
			</view>
		</view>
		
		<view class="form-group">
			<view class="form-label">一句话简述 <text class="required">*</text></view>
			<view class="input-container">
				<input 
					class="form-input" 
					:value="introduction" 
					@input="$emit('update:introduction', $event.detail.value)"
					placeholder="用一句话描述产品核心价值 (50字以内)"
					placeholder-class="input-placeholder"
					maxlength="50"
				/>
			</view>
		</view>
		
		<view class="form-group">
			<view class="form-label">产品详述 <text class="required">*</text></view>
			<view class="input-container">
				<textarea 
					class="form-textarea" 
					:value="description" 
					@input="$emit('update:description', $event.detail.value)"
					placeholder="请详细描述产品的功能、目标用户和核心优势..."
					placeholder-class="input-placeholder"
					maxlength="1000"
					auto-height
				/>
				<view class="char-count">{{ description.length }}/1000</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'BasicInfoForm',
	props: {
		name: { type: String, default: '' },
		introduction: { type: String, default: '' },
		description: { type: String, default: '' }
	}
}
</script>

<style scoped>
.basic-info-form { width: 100%; }
.form-group { margin-bottom: 56rpx; }

.form-label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.9);
	margin-bottom: 24rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
}

.required { color: #FF4D4D; margin-left: 8rpx; }

.form-input {
	width: 100%;
	height: 96rpx;
	padding: 0 32rpx;
	background: rgba(255, 255, 255, 0.03);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	border-radius: 20rpx;
	color: #FFF;
	font-size: 28rpx;
	box-sizing: border-box;
	transition: all 0.3s;
}
.form-input:focus { border-color: rgba(204, 255, 0, 0.5); background: rgba(255, 255, 255, 0.05); }

.form-textarea {
	width: 100%;
	min-height: 180rpx;
	padding: 32rpx;
	background: rgba(255, 255, 255, 0.03);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	border-radius: 20rpx;
	color: #FFF;
	font-size: 28rpx;
	line-height: 1.6;
	box-sizing: border-box;
}

.char-count { text-align: right; font-size: 20rpx; color: rgba(255, 255, 255, 0.2); margin-top: 8rpx; }
.input-placeholder { color: rgba(255, 255, 255, 0.3); }
</style>
