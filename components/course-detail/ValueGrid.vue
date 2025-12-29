<template>
	<view class="card">
		<view class="sec-header">
			<view class="sec-title">你将获得什么</view>
		</view>
		<view class="value-grid">
			<view class="value-item" v-for="(item, idx) in items" :key="idx">
				<view class="vi-icon">✓</view>
				<view class="vi-text" v-html="item"></view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'ValueGrid',
	props: {
		items: {
			type: Array,
			default: () => [
				'掌握整套 VI 设计<br>底层逻辑',
				'学习用设计提升<br>产品转化率',
				'50+ 套大厂内部<br>设计规范模板',
				'加入高阶社群<br>对接商业单'
			]
		}
	}
}
</script>

<style scoped>
.card {
	background: #121212;
	border-radius: 48rpx;
	padding: 40rpx;
	margin-bottom: 32rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.sec-header {
	margin-bottom: 32rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.sec-title {
	font-size: 34rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	gap: 16rpx;
	color: #F1F1F1;
}

.sec-title::before {
	content: '';
	width: 8rpx;
	height: 32rpx;
	background: #CCFF00;
	border-radius: 8rpx;
}

.value-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 20rpx;
}

.value-item {
	background: rgba(255, 255, 255, 0.03);
	border-radius: 32rpx;
	padding: 24rpx;
	display: flex;
	align-items: flex-start;
	gap: 16rpx;
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.vi-icon {
	width: 40rpx;
	height: 40rpx;
	background: #CCFF00;
	color: #121212;
	border-radius: 50%;
	text-align: center;
	line-height: 40rpx;
	font-size: 26rpx;
	font-weight: 900;
	flex-shrink: 0;
}

.vi-text {
	font-size: 24rpx;
	color: rgba(241, 241, 241, 0.8);
	line-height: 1.5;
	font-weight: 500;
}
</style>
