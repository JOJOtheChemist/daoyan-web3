<template>
	<view class="card" v-if="activity">
		<view class="intro-text">
			<text class="intro-highlight">活动简介</text>
			{{ activity.description || '暂无详细描述' }}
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
			<view class="timeline-item" v-for="(item, index) in (activity.agenda || agenda)" 
				:key="index" :class="{ highlight: item.highlight }">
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
	props: {
		activity: {
			type: Object,
			default: () => null
		}
	},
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
				'建议商务休闲装，派对环节可轻松着装'
			]
		};
	}
}
</script>

<style scoped>
.card {
	background: rgba(255, 255, 255, 0.03);
	backdrop-filter: blur(20px);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 48rpx;
	padding: 48rpx 40rpx;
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
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.bold {
	font-weight: 700;
	color: #CCFF00;
}

.agenda-box {
	margin-bottom: 48rpx;
	padding-left: 16rpx;
}

.timeline-item {
	position: relative;
	padding-left: 48rpx;
	padding-bottom: 40rpx;
	border-left: 2px solid rgba(255, 255, 255, 0.05);
}

.timeline-item:last-child {
	border-left: 2px solid transparent;
	padding-bottom: 0;
}

.timeline-dot {
	position: absolute;
	left: -11rpx;
	top: 8rpx;
	width: 20rpx;
	height: 20rpx;
	border-radius: 50%;
	background: #1a1a1a;
	border: 2px solid #555;
}

.timeline-item.highlight .timeline-dot {
	background: #CCFF00;
	border-color: #CCFF00;
	width: 24rpx;
	height: 24rpx;
	left: -13rpx;
	box-shadow: 0 0 15rpx rgba(204, 255, 0, 0.4);
}

.time-label {
	font-size: 26rpx;
	font-weight: 700;
	color: #F1F1F1;
	margin-bottom: 4rpx;
	display: block;
}

.tag-party {
	background: #CCFF00;
	color: #050505;
	font-size: 20rpx;
	padding: 2rpx 12rpx;
	border-radius: 8rpx;
	margin-left: 12rpx;
}

.content-label {
	font-size: 24rpx;
	color: #64748b;
	display: block;
}

.notice-box {
	background: rgba(255, 255, 255, 0.02);
	border: 1px solid rgba(255, 255, 255, 0.05);
	border-radius: 32rpx;
	padding: 32rpx;
}

.notice-title {
	font-size: 26rpx;
	font-weight: 800;
	color: #F1F1F1;
	margin-bottom: 20rpx;
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.notice-title::before {
	content: '';
	width: 8rpx;
	height: 28rpx;
	background: #CCFF00;
	border-radius: 4rpx;
}

.notice-list {
	font-size: 22rpx;
	color: #94a3b8;
	line-height: 1.8;
}

.notice-item {
	margin-bottom: 12rpx;
}

.notice-item:last-child {
	margin-bottom: 0;
}
</style>
