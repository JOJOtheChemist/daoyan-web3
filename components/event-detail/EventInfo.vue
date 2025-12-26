<template>
	<view class="card">
		<!-- 已结束印章 -->
		<view class="stamp-overlay">
			<text class="stamp-text">已结束</text>
		</view>
		
		<view class="tag-row">
			<text class="tag tag-primary">AI 创业</text>
			<text class="tag tag-accent">投资对接</text>
			<text class="tag tag-outline">项目路演</text>
		</view>
		
		<text class="title">2024 AI 创业大赛初赛\nJuly Selection</text>
		
		<view class="info-grid">
			<view class="info-box">
				<text class="info-label">活动时间</text>
				<text class="info-val">07-15 <text class="info-time">09:00-17:00</text></text>
			</view>
			<view class="info-box">
				<text class="info-label">北京 · 中关村</text>
				<text class="info-val">国际会议中心 3号厅</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'EventInfo'
}
</script>

<style scoped>
.card {
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
	animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	position: relative;
	overflow: hidden;
}

@keyframes slideUp {
	from {
		opacity: 0;
		transform: translateY(40rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.tag-row {
	display: flex;
	gap: 16rpx;
	margin-bottom: 24rpx;
	flex-wrap: wrap;
}

.tag {
	font-size: 22rpx;
	font-weight: 700;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
}

.tag-primary {
	background: #6C5DD3;
	color: white;
}

.tag-accent {
	background: #C4F82B;
	color: #1F2937;
}

.tag-outline {
	border: 1px solid #E5E7EB;
	color: #6B7280;
}

.title {
	font-size: 44rpx;
	line-height: 1.3;
	margin-bottom: 32rpx;
	background: linear-gradient(90deg, #1F2937, #4B5563);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	background-clip: text;
	font-weight: 900;
	letter-spacing: -1rpx;
	display: block;
}

.info-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 20rpx;
}

.info-box {
	background: #F9FAFB;
	border-radius: 36rpx;
	padding: 28rpx;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.info-label {
	font-size: 22rpx;
	color: #6B7280;
	margin-bottom: 8rpx;
}

.info-val {
	font-size: 26rpx;
	font-weight: 700;
	color: #1F2937;
}

.info-time {
	font-weight: 400;
	color: #6B7280;
	font-size: 24rpx;
}

/* 已结束印章样式 */
.stamp-overlay {
	position: absolute;
	top: 40rpx;
	right: 40rpx;
	width: 160rpx;
	height: 160rpx;
	border: 6rpx solid #6C5DD3;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transform: rotate(-15deg);
	pointer-events: none;
	background: rgba(255, 255, 255, 0.95);
	z-index: 10;
	animation: stampAppear 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
	box-shadow: 0 0 0 4rpx rgba(255, 255, 255, 0.8);
}

.stamp-overlay::after {
	content: '';
	position: absolute;
	top: 8rpx;
	left: 8rpx;
	right: 8rpx;
	bottom: 8rpx;
	border: 2rpx solid #6C5DD3;
	border-radius: 50%;
}

.stamp-text {
	color: #6C5DD3;
	font-weight: 900;
	font-size: 28rpx;
	letter-spacing: 2rpx;
}

@keyframes stampAppear {
	from {
		opacity: 0;
		transform: rotate(-15deg) scale(1.5);
	}
	to {
		opacity: 1;
		transform: rotate(-15deg) scale(1);
	}
}
</style>
