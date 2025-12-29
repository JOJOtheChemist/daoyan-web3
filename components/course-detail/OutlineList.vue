<template>
	<view class="card">
		<view class="sec-header">
			<view class="sec-title">课程大纲</view>
			<text class="sec-sub">{{ summary }}</text>
		</view>
		<view class="outline-list">
			<view class="chapter-item" :class="{ locked: item.locked }" v-for="(item, idx) in chapters" :key="idx">
				<view class="chap-idx">{{ (idx + 1).toString().padStart(2, '0') }}</view>
				<view class="chap-content">
					<view class="chap-title">{{ item.title }}</view>
					<view class="chap-meta">
						<text class="status-tag" :class="item.locked ? 'st-lock':'st-free'">{{ item.locked ? '🔒 待解锁' : '试看中' }}</text>
						<text>{{ item.duration }} · {{ item.tag }}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'OutlineList',
	props: {
		summary: {
			type: String,
			default: '共4章 · 24节 · 8小时'
		},
		chapters: {
			type: Array,
			default: () => ([
				{ title: '认知篇：为什么你的品牌没有记忆点？', duration: '15:30', tag: '理论基础', locked: false },
				{ title: '实操篇：超级符号的提炼与设计', duration: '45:10', tag: '核心技能', locked: true },
				{ title: '落地篇：物料延展与印刷规范', duration: '32:00', tag: '避坑指南', locked: true },
				{ title: '复盘篇：3个真实品牌全案拆解', duration: '60:00', tag: '案例分析', locked: true },
			])
		}
	}
}
</script>

<style scoped>
.card { background: #121212; border-radius: 48rpx; padding: 40rpx; margin-bottom: 32rpx; box-shadow: 0 20rpx 60rpx rgba(0,0,0,0.3); border: 1px solid rgba(255, 255, 255, 0.05); }
.sec-header { margin-bottom: 24rpx; display: flex; align-items: center; justify-content: space-between; }
.sec-title { font-size: 34rpx; font-weight: 800; display: flex; align-items: center; gap: 16rpx; color: #F1F1F1; }
.sec-title::before { content:''; width:8rpx; height:32rpx; background:#CCFF00; border-radius:8rpx; }
.sec-sub { font-size: 22rpx; color: rgba(241, 241, 241, 0.6); }
.outline-list { display: flex; flex-direction: column; }
.chapter-item { display: flex; gap: 24rpx; padding: 32rpx 0; border-bottom: 2rpx dashed rgba(255, 255, 255, 0.1); }
.chapter-item:last-child { border-bottom: none; }
.chap-idx { font-size: 28rpx; font-weight: 800; color: rgba(241, 241, 241, 0.4); width: 48rpx; text-align: center; margin-top: 4rpx; }
.chap-content { flex: 1; }
.chap-title { font-size: 28rpx; font-weight: 600; margin-bottom: 12rpx; color: #F1F1F1; }
.chap-meta { font-size: 22rpx; color: rgba(241, 241, 241, 0.5); display: flex; align-items: center; gap: 16rpx; }
.status-tag { font-size: 20rpx; padding: 6rpx 12rpx; border-radius: 8rpx; font-weight: 600; }
.st-free { background: #CCFF00; color: #121212; }
.st-lock { background: rgba(255, 255, 255, 0.05); color: rgba(241, 241, 241, 0.4); display: inline-flex; align-items: center; gap: 6rpx; }
.chapter-item.locked .chap-title { color: rgba(241, 241, 241, 0.4); }
</style>
