<template>
	<view class="card" v-if="activity">
		<!-- 活动简介 -->
		<view class="intro-text" v-if="activity.description">
			<text class="intro-highlight">活动简介</text>
			{{ activity.description }}
		</view>

		<view class="section-title">活动亮点</view>
		<view class="highlights-grid">
			<template v-if="activity.highlights && activity.highlights.length > 0">
				<view class="hl-item" v-for="(hl, hidx) in activity.highlights" :key="hidx">
					<rich-text :nodes="hl"></rich-text>
				</view>
			</template>
			<view v-else class="hl-item">
				<text class="placeholder-text">✦ 精彩亮点正在筹备中...</text>
			</view>
		</view>

		<view class="section-title">活动议程</view>
		<view class="agenda-list">
			<template v-if="activity.agenda && activity.agenda.length > 0">
				<view class="agenda-item" v-for="(item, idx) in activity.agenda" :key="idx" :class="{ active: item.highlight }">
					<view class="ag-time">
						<text class="time-text">{{ item.time }}</text>
						<view class="time-dot"></view>
					</view>
					<view class="ag-content">
						<view class="ag-title">
							<text>{{ item.content }}</text>
							<text v-if="item.tag" class="ag-tag">{{ item.tag }}</text>
						</view>
					</view>
				</view>
			</template>
			<view v-else class="agenda-item">
				<view class="ag-time">
					<text class="time-text placeholder-text">待定</text>
					<view class="time-dot"></view>
				</view>
				<view class="ag-content">
					<text class="placeholder-text">议程规划中，敬请期待</text>
				</view>
			</view>
		</view>

		<view class="section-title">参与须知</view>
		<view class="notice-list">
			<template v-if="activity.notices && activity.notices.length > 0">
				<view class="notice-item" v-for="(notice, nidx) in activity.notices" :key="nidx">
					<text class="n-dot">•</text>
					<text class="n-text">{{ notice }}</text>
				</view>
			</template>
			<view v-else class="notice-item">
				<text class="n-dot">•</text>
				<text class="placeholder-text">暂无特别说明</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'EventDetails',
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	}
}
</script>

<style scoped>
.card {
	background: rgba(255, 255, 255, 0.03);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 48rpx;
	padding: 48rpx 40rpx 32rpx;
	margin-bottom: 24rpx;
}

.intro-text {
	font-size: 28rpx;
	line-height: 1.6;
	color: #CBD5E1;
	margin-bottom: 40rpx;
	font-weight: 500;
	text-align: justify;
}

.intro-highlight {
	background: rgba(204, 255, 0, 0.15);
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	color: #CCFF00;
	font-weight: 700;
}

.highlight-text {
	color: #CCFF00;
	font-weight: 700;
}

.section-title {
	font-size: 32rpx;
	font-weight: 800;
	margin-bottom: 24rpx;
	display: flex;
	align-items: center;
	gap: 12rpx;
	color: #F1F1F1;
}

.section-title::before {
	content: '';
	width: 8rpx;
	height: 32rpx;
	background: #CCFF00;
	border-radius: 8rpx;
}

.placeholder-item {
	border-style: dashed;
	opacity: 0.6;
}

.placeholder-text {
	color: #64748b;
	font-style: italic;
	font-size: 24rpx;
}


.highlights-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 20rpx;
	margin-bottom: 48rpx;
}

.hl-item {
	background: rgba(255, 255, 255, 0.02);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 24rpx;
	padding: 24rpx;
	font-size: 22rpx;
	line-height: 1.4;
	color: #F1F1F1;
}

.agenda-list {
	margin-bottom: 48rpx;
	padding-left: 12rpx;
}

.agenda-item {
	position: relative;
	padding-left: 48rpx;
	padding-bottom: 40rpx;
	border-left: 2px solid rgba(255, 255, 255, 0.05);
}

.agenda-item:last-child {
	border-left: 2px solid transparent;
	padding-bottom: 0;
}

.time-dot {
	position: absolute;
	left: -11rpx;
	top: 8rpx;
	width: 20rpx;
	height: 20rpx;
	border-radius: 50%;
	background: #1a1a1a;
	border: 2px solid #555;
	z-index: 2;
}

.agenda-item.active .time-dot {
	background: #CCFF00;
	border-color: #CCFF00;
	box-shadow: 0 0 15rpx rgba(204, 255, 0, 0.4);
}

.time-text {
	font-size: 26rpx;
	font-weight: 700;
	color: #F1F1F1;
	margin-bottom: 4rpx;
	display: block;
}

.ag-title {
	font-size: 24rpx;
	color: #94a3b8;
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.ag-tag {
	background: rgba(204, 255, 0, 0.1);
	color: #CCFF00;
	font-size: 18rpx;
	padding: 2rpx 10rpx;
	border-radius: 4rpx;
}

.notice-list {
	margin-bottom: 0;
}

.notice-item {
	display: flex;
	gap: 12rpx;
	margin-bottom: 16rpx;
	font-size: 24rpx;
	color: #94a3b8;
	line-height: 1.6;
}

.notice-item:last-child {
	margin-bottom: 0;
}

.n-dot {
	color: #CCFF00;
	font-weight: 900;
}
</style>
