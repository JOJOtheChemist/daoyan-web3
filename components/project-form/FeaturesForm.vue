<template>
	<view class="features-form-wrap">
		<view class="form-label">核心特性 (最多 4 项)</view>
		<view class="form-tips-label">突出的亮点特性，将以结构化形式展示</view>
		
		<view class="features-list">
			<view v-for="(feature, index) in features" :key="index" class="feature-edit-item">
				<view class="feature-item-header">
					<text class="feature-index">特性 {{ index + 1 }}</text>
					<text class="remove-feature" @click="removeFeature(index)">删除</text>
				</view>
				<view class="feature-item-inputs">
					<input 
						class="small-input title-input" 
						:value="feature.title"
						@input="updateFeature(index, 'title', $event.detail.value)"
						placeholder="特性标题 (如: 毫秒级视觉结算)" 
						maxlength="12"
					/>
					<textarea 
						class="small-textarea" 
						:value="feature.description"
						@input="updateFeature(index, 'description', $event.detail.value)"
						placeholder="特性详细描述 (如: 0.5秒内识别菜品并计价)" 
						maxlength="60" 
						auto-height 
					/>
					<view class="style-selector">
						<text class="style-label">展示风格：</text>
						<view class="style-options">
							<view 
								class="style-opt opt-purple" 
								:class="{active: feature.style === 'fb-purple'}" 
								@click="updateFeature(index, 'style', 'fb-purple')"
							>商务紫</view>
							<view 
								class="style-opt opt-green" 
								:class="{active: feature.style === 'fb-green'}" 
								@click="updateFeature(index, 'style', 'fb-green')"
							>科技绿</view>
						</view>
					</view>
				</view>
			</view>
			
			<view v-if="features.length < 4" class="add-feature-btn" @click="addFeature">
				<text>+ 添加特性亮点</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'FeaturesForm',
	props: {
		features: { type: Array, default: () => [] }
	},
	methods: {
		addFeature() {
			if (this.features.length >= 4) return;
			
			const newFeatures = [...this.features, {
				title: '',
				description: '',
				style: 'fb-purple'
			}];
			
			this.$emit('update:features', newFeatures);
		},
		removeFeature(index) {
			const newFeatures = [...this.features];
			newFeatures.splice(index, 1);
			this.$emit('update:features', newFeatures);
		},
		updateFeature(index, field, value) {
			const newFeatures = [...this.features];
			newFeatures[index][field] = value;
			this.$emit('update:features', newFeatures);
		}
	}
}
</script>

<style scoped>
.features-form-wrap { margin-bottom: 56rpx; }

.form-label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.9);
	margin-bottom: 24rpx;
	font-weight: 600;
}
.form-tips-label { font-size: 22rpx; color: rgba(255, 255, 255, 0.3); margin-bottom: 20rpx; margin-top: -12rpx; }

.feature-edit-item {
	background: rgba(255, 255, 255, 0.05);
	border-radius: 24rpx;
	padding: 24rpx;
	margin-bottom: 24rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.feature-item-header {
	display: flex;
	justify-content: space-between;
	margin-bottom: 20rpx;
}
.feature-index { font-size: 22rpx; color: #CCFF00; font-weight: 700; }
.remove-feature { font-size: 22rpx; color: #FF4D4D; padding: 4rpx 12rpx; background: rgba(255, 77, 77, 0.1); border-radius: 8rpx; }

.feature-item-inputs { display: flex; flex-direction: column; gap: 16rpx; }

.small-input {
	width: 100%;
	height: 80rpx;
	background: rgba(255, 255, 255, 0.05);
	border: 1rpx solid rgba(255, 255, 255, 0.1);
	border-radius: 12rpx;
	padding: 0 20rpx;
	font-size: 24rpx;
	color: #FFF;
	box-sizing: border-box;
}

.small-textarea {
	width: 100%;
	background: rgba(255, 255, 255, 0.05);
	border: 1rpx solid rgba(255, 255, 255, 0.1);
	border-radius: 12rpx;
	padding: 16rpx 20rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.8);
	min-height: 100rpx;
	box-sizing: border-box;
}

.style-selector { display: flex; align-items: center; gap: 16rpx; margin: 8rpx 0; }
.style-label { font-size: 22rpx; color: rgba(255, 255, 255, 0.4); }
.style-options { display: flex; gap: 12rpx; }

.style-opt {
	font-size: 20rpx;
	padding: 6rpx 20rpx;
	border-radius: 99rpx;
	border: 1rpx solid transparent;
	transition: all 0.2s;
}
.opt-purple { background: rgba(108, 93, 211, 0.1); color: #6C5DD3; border-color: rgba(108, 93, 211, 0.3); }
.opt-purple.active { background: #6C5DD3; color: #FFF; }
.opt-green { background: rgba(204, 255, 0, 0.1); color: #CCFF00; border-color: rgba(204, 255, 0, 0.3); }
.opt-green.active { background: #CCFF00; color: #000; }

.add-feature-btn {
	width: 100%;
	height: 88rpx;
	border: 1rpx dashed rgba(204, 255, 0, 0.3);
	border-radius: 20rpx;
	background: rgba(204, 255, 0, 0.02);
	display: flex; align-items: center; justify-content: center;
	font-size: 26rpx; color: #CCFF00;
}
</style>
