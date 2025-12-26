<template>
	<view class="card">
		<view class="intro-text">
			<text class="intro-highlight">这不仅仅是一场训练营,更是一场狂欢派对!</text>
			集结全国300+位新消费主理人,告别沉闷PPT,只有激烈的思维碰撞、沉浸式工作坊和夜晚的 <text class="highlight-text">电音 After Party</text>。
		</view>

		<view class="section-title">活动亮点</view>
		<view class="highlights-grid">
			<view class="hl-item">
				<text>与 <text class="bold">10+ 一线投资机构</text> 面对面交流</text>
			</view>
			<view class="hl-item">
				<text><text class="bold">50+ 创新品牌主理人</text> 现场干货分享</text>
			</view>
			<view class="hl-item">
				<text><text class="bold">专属对接环节</text>\n促进品牌深度合作</text>
			</view>
			<view class="hl-item">
				<text><text class="bold">电音派对</text>\n在放松中拓展人脉</text>
			</view>
		</view>

		<view class="section-title">活动议程</view>
		<view class="agenda-box">
			<view class="timeline-item" v-for="(item, index) in agenda" :key="index" :class="{ highlight: item.highlight }">
				<view class="timeline-dot"></view>
				<text class="time-label">{{ item.time }} <text v-if="item.tag" class="tag-party">{{ item.tag }}</text></text>
				<text class="content-label">{{ item.content }}</text>
			</view>
		</view>

		<view class="notice-box">
			<view class="notice-title">参与须知</view>
			<view class="notice-list">
				<view class="notice-item" v-for="(notice, index) in notices" :key="index">
					• {{ notice }}
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'EventDetails',
	data() {
		return {
			agenda: [
				{ time: '14:00 - 14:30', content: '签到入场 & 自由交流' },
				{ time: '14:30 - 15:00', content: '开幕式 & 嘉宾致辞' },
				{ time: '15:00 - 17:00', content: '品牌增长工作坊(第一场)' },
				{ time: '17:00 - 17:30', content: '茶歇 & 社交时间 ☕️' },
				{ time: '17:30 - 19:30', content: '品牌增长工作坊(第二场)' },
				{ time: '19:30 - 22:00', content: 'After Party & 电音派对 🎵', tag: 'PARTY', highlight: true }
			],
			notices: [
				'请提前 15 分钟签到，凭报名手机号领取参会证',
				'现场提供茶歇和晚餐，可自由交流',
				'报名截止：2025-12-20 24:00',
				'如需取消请提前 3 天操作，以免影响信用',
				'建议商务休闲装，派对环节可轻松着装'
			]
		};
	}
}
</script>

<style scoped>
.card {
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
	margin-bottom: 24rpx;
	box-shadow: 0 20rpx 60rpx rgba(108, 93, 211, 0.08);
}

.intro-text {
	font-size: 28rpx;
	line-height: 1.6;
	color: #1F2937;
	margin-bottom: 40rpx;
	font-weight: 500;
	text-align: justify;
}

.intro-highlight {
	background: linear-gradient(120deg, #E0C3FC 0%, #F3E8FF 100%);
	padding: 4rpx 8rpx;
	border-radius: 8rpx;
	color: #6C5DD3;
	font-weight: 700;
}

.highlight-text {
	color: #6C5DD3;
	font-weight: 700;
}

.section-title {
	font-size: 32rpx;
	font-weight: 800;
	margin-bottom: 24rpx;
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.section-title::before {
	content: '';
	width: 8rpx;
	height: 32rpx;
	background: #C4F82B;
	border-radius: 8rpx;
}

.highlights-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 20rpx;
	margin-bottom: 48rpx;
}

.hl-item {
	background: #F9FAFB;
	border: 1px solid #F3F4F6;
	border-radius: 24rpx;
	padding: 24rpx;
	font-size: 22rpx;
	line-height: 1.4;
	color: #1F2937;
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.bold {
	font-weight: 700;
}

.agenda-box {
	margin-bottom: 48rpx;
	padding-left: 16rpx;
}

.timeline-item {
	position: relative;
	padding-left: 48rpx;
	padding-bottom: 40rpx;
	border-left: 2px solid #F3F4F6;
}

.timeline-item:last-child {
	border-left: 2px solid transparent;
	padding-bottom: 0;
}

.timeline-dot {
	position: absolute;
	left: -12rpx;
	top: 4rpx;
	width: 20rpx;
	height: 20rpx;
	border-radius: 50%;
	background: #FFFFFF;
	border: 2px solid #6C5DD3;
}

.timeline-item.highlight .timeline-dot {
	background: #C4F82B;
	border-color: #1F2937;
	width: 24rpx;
	height: 24rpx;
	left: -14rpx;
	box-shadow: 0 0 0 6rpx rgba(196, 248, 43, 0.3);
}

.time-label {
	font-size: 26rpx;
	font-weight: 700;
	color: #1F2937;
	margin-bottom: 4rpx;
	display: block;
}

.tag-party {
	background: #1F2937;
	color: #C4F82B;
	font-size: 20rpx;
	padding: 2rpx 12rpx;
	border-radius: 8rpx;
	margin-left: 12rpx;
}

.content-label {
	font-size: 24rpx;
	color: #6B7280;
	display: block;
}

.notice-box {
	background: #F9FAFB;
	border: 1px solid #E5E7EB;
	border-radius: 32rpx;
	padding: 32rpx;
}

.notice-title {
	font-size: 26rpx;
	font-weight: 800;
	color: #1F2937;
	margin-bottom: 20rpx;
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.notice-title::before {
	content: '';
	width: 8rpx;
	height: 28rpx;
	background: #6C5DD3;
	border-radius: 4rpx;
}

.notice-list {
	font-size: 22rpx;
	color: #6B7280;
	line-height: 1.8;
}

.notice-item {
	margin-bottom: 12rpx;
}

.notice-item:last-child {
	margin-bottom: 0;
}
</style>
