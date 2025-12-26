<template>
	<view class="course-list">
		<view class="h-title">实战训练营 🎓</view>

		<view class="course-item">
			<view class="course-thumb" style="background:linear-gradient(135deg, #f0abfc, #c084fc);"></view>
			<view class="course-info">
				<view class="c-title">Midjourney 商业级海报实战</view>
				<text class="c-desc">导师: Echo | 24 节录播 + 4 次直播</text>
				<view class="c-price">会员免费 <text style="text-decoration:line-through; color:#cbd5e1; font-size:9px; font-weight:400; margin-left:4px;">¥199</text></view>
			</view>
			<button class="btn-mini" style="background:#e0e7ff; color:#6366f1;">学习</button>
		</view>

		<view class="course-item">
			<view class="course-thumb" style="background:linear-gradient(135deg, #86efac, #3b82f6);"></view>
			<view class="course-info">
				<view class="c-title">AI Agent 智能体开发入门</view>
				<text class="c-desc">共建团队出品 | 零代码基础</text>
				<view class="c-price">200 积分兑换</view>
			</view>
			<button class="btn-mini" style="background:#e0e7ff; color:#6366f1;">兑换</button>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'XlabCourses'
	}
</script>

<style scoped>
	.course-list {
		padding: 0 16px;
		margin-top: 24px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	
	.h-title {
		font-size: 20px;
		font-weight: 800;
		line-height: 1;
		margin-bottom: 12px;
	}

	.course-item {
		background: white;
		border-radius: 20px;
		padding: 12px;
		display: flex;
		gap: 12px;
		align-items: center;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
	}

	.course-thumb {
		width: 60px;
		height: 60px;
		background: #dcfce7;
		border-radius: 12px;
		flex-shrink: 0;
	}

	.course-info {
		flex: 1;
	}

	.c-title {
		font-size: 14px;
		font-weight: 700;
		margin-bottom: 4px;
	}

	.c-desc {
		font-size: 10px;
		color: #64748b;
        display: block;
	}

	.c-price {
		font-size: 11px;
		font-weight: 700;
		color: #6366f1;
		margin-top: 4px;
	}

	.btn-mini {
		font-size: 11px;
		padding: 0 12px;
		border-radius: 50px;
		border: none;
		font-weight: 700;
        height: 24px;
        line-height: 24px;
        margin: 0;
	}
    
    button::after { border: none; }
</style>
