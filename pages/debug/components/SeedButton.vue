<template>
	<button 
		class="seed-btn" 
		:class="gradientClass" 
		:loading="isLoading" 
		@click="handleClick"
	>
		{{ isLoading ? '处理中...' : title }}
	</button>
</template>

<script>
export default {
	name: 'SeedButton',
	props: {
		title: {
			type: String,
			required: true
		},
		confirmTitle: {
			type: String,
			default: '确认操作'
		},
		confirmContent: {
			type: String,
			required: true
		},
		operation: {
			type: Function,
			required: true
		},
		gradientClass: {
			type: String,
			default: ''
		},
		loading: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			isLoading: false
		}
	},
	watch: {
		loading(val) {
			this.isLoading = val;
		}
	},
	methods: {
		handleClick() {
			if (this.isLoading) return;
			
			uni.showModal({
				title: this.confirmTitle,
				content: this.confirmContent,
				success: async (res) => {
					if (res.confirm) {
						this.isLoading = true;
						this.$emit('update:loading', true);
						
						try {
							const result = await this.operation();
							this.isLoading = false;
							this.$emit('update:loading', false);
							this.$emit('success', result);
						} catch (error) {
							this.isLoading = false;
							this.$emit('update:loading', false);
							this.$emit('error', error);
						}
					}
				}
			});
		}
	}
}
</script>

<style scoped>
.seed-btn {
	background: #CCFF00;
	color: #050505;
	font-weight: 700;
	border-radius: 99rpx;
	height: 100rpx;
	line-height: 100rpx;
	border: none;
	margin-bottom: 20rpx;
	width: 100%;
}

.update-btn {
	background: linear-gradient(to right, #4ade80, #3b82f6);
}

.expert-btn {
	background: linear-gradient(to right, #3b82f6, #8b5cf6);
}

.activities-btn {
	background: linear-gradient(to right, #f43f5e, #fb923c);
}

.products-btn {
	background: linear-gradient(to right, #fb923c, #CCFF00);
}

.courses-btn {
	background: linear-gradient(to right, #CCFF00, #3A41C6);
}

.batch-upload-btn {
	background: linear-gradient(to right, #10b981, #06b6d4);
}

.upload-logos-btn {
	background: linear-gradient(to right, #ec4899, #8b5cf6);
}
</style>
