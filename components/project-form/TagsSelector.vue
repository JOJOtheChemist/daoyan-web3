<template>
	<view class="tags-selector-wrap">
		<view class="form-label">产品类型 <text class="required">*</text></view>
		<view class="tag-selector">
			<view 
				v-for="tag in availableTags" 
				:key="tag"
				class="tag-item"
				:class="{ active: selectedTags.includes(tag) }"
				@click="toggleTag(tag)"
			>
				{{ tag }}
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'TagsSelector',
	props: {
		selectedTags: { type: Array, default: () => [] },
		availableTags: { 
			type: Array, 
			default: () => ['Software', 'Hardware', 'Plugin', 'Service'] 
		}
	},
	methods: {
		toggleTag(tag) {
			const index = this.selectedTags.indexOf(tag);
			const newTags = [...this.selectedTags];
			
			if (index > -1) {
				newTags.splice(index, 1);
			} else {
				newTags.push(tag);
			}
			
			this.$emit('update:selectedTags', newTags);
		}
	}
}
</script>

<style scoped>
.tags-selector-wrap { margin-bottom: 56rpx; }

.form-label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.9);
	margin-bottom: 24rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
}
.required { color: #FF4D4D; margin-left: 8rpx; }

.tag-selector { display: flex; flex-wrap: wrap; gap: 16rpx; }

.tag-item {
	padding: 10rpx 28rpx;
	background: rgba(255, 255, 255, 0.04);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	border-radius: 99rpx;
	font-size: 22rpx;
	color: rgba(255, 255, 255, 0.5);
	transition: all 0.3s;
}

.tag-item.active {
	background: rgba(204, 255, 0, 0.1);
	border-color: rgba(204, 255, 0, 0.6);
	color: #CCFF00;
	font-weight: 600;
}
</style>
