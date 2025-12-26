<template>
	<view class="course-section">
		<view class="section-header">
			<view class="title">实战训练营</view>
			<view class="subtitle">从零到一掌握 AI 实战技能</view>
		</view>

		<scroll-view class="course-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<view class="course-grid">
				<!-- Row 1, Item 1 -->
				<view class="course-item" @click="goToCourseDetail">
					<view class="course-thumb mj-grad"></view>
					<view class="course-info">
						<view class="c-title">Midjourney 商业级海报实战</view>
						<text class="c-desc">Echo | 24 节录播 + 4 次直播</text>
						<view class="price-row">
							<text class="c-price">会员免费</text>
						</view>
					</view>
					<view class="btn-action">学习</view>
				</view>

				<!-- Row 2, Item 1 -->
				<view class="course-item" @click="goToCourseDetail">
					<view class="course-thumb agent-grad"></view>
					<view class="course-info">
						<view class="c-title">AI Agent 智能体开发入门</view>
						<text class="c-desc">共建团队出品 | 零代码基础</text>
						<view class="price-row">
							<text class="c-price secondary">200 积分</text>
						</view>
					</view>
					<view class="btn-action secondary">兑换</view>
				</view>

				<!-- Row 1, Item 2 -->
				<view class="course-item" @click="goToCourseDetail">
					<view class="course-thumb flux-grad"></view>
					<view class="course-info">
						<view class="c-title">Flux.1 极致写实人像大课</view>
						<text class="c-desc">顶级摄影师加盟授课</text>
						<view class="price-row">
							<text class="c-price">会员免费</text>
						</view>
					</view>
					<view class="btn-action">学习</view>
				</view>

				<!-- Row 2, Item 2 -->
				<view class="course-item" @click="goToCourseDetail">
					<view class="course-thumb video-grad"></view>
					<view class="course-info">
						<view class="c-title">Luma/Kling 视频创作营</view>
						<text class="c-desc">掌握最新动态视觉技术</text>
						<view class="price-row">
							<text class="c-price secondary">500 积分</text>
						</view>
					</view>
					<view class="btn-action secondary">兑换</view>
				</view>
                
                <view style="width: 16px; height: 100%; flex-shrink: 0;"></view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightCoursesSection',
		methods: {
			goToCourseDetail() {
				uni.navigateTo({
					url: '/pages/course-detail/course-detail'
				})
			}
		}
	}
</script>

<style scoped>
	.course-section {
		margin-top: 8px;
	}

	.section-header {
		padding: 0 8px;
		margin-bottom: 12px;
	}

	.title {
		font-weight: 700;
		font-size: 16px;
		color: #F1F1F1;
	}

	.subtitle {
		font-size: 12px;
		color: #6b7280;
		margin-top: 4px;
	}
    
    .course-scroll {
        width: 100%;
        display: flex;
        flex-direction: row;
    }
	
	.course-grid {
		display: flex;
		flex-direction: column;
		flex-wrap: wrap;
		height: 180px; /* Exact height for 2 rows */
		gap: 12px;
	}

	.course-item {
		background-color: #121212;
		border-radius: 20px;
		padding: 10px;
		display: flex;
		gap: 12px;
		align-items: center;
		border: 1px solid rgba(255, 255, 255, 0.05);
        width: 280px;
        height: 84px; /* Fixed height for each row */
        box-sizing: border-box;
        margin-right: 12px; /* Gap between items in rows */
	}

	.course-thumb {
		width: 60px;
		height: 60px;
		border-radius: 12px;
		flex-shrink: 0;
	}
    
    .mj-grad { background: linear-gradient(135deg, #f0abfc, #B547FF); }
    .agent-grad { background: linear-gradient(135deg, #CCFF00, #3b82f6); }
    .flux-grad { background: linear-gradient(135deg, #10b981, #3b82f6); }
    .video-grad { background: linear-gradient(135deg, #f59e0b, #ef4444); }

	.course-info {
		flex: 1;
        min-width: 0;
	}

	.c-title {
		font-size: 13px;
		font-weight: 700;
		color: #F1F1F1;
		margin-bottom: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
	}

	.c-desc {
		font-size: 10px;
		color: #94a3b8;
        display: block;
        margin-bottom: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
	}

	.price-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.c-price {
		font-size: 11px;
		font-weight: 700;
		color: #CCFF00;
	}
    
    .c-price.secondary {
        color: #B547FF;
    }

	.btn-action {
		font-size: 10px;
		padding: 4px 12px;
		border-radius: 50px;
		background: #CCFF00;
		color: #000;
		font-weight: 700;
        flex-shrink: 0;
	}
    
    .btn-action.secondary {
        background: rgba(181, 71, 255, 0.1);
        color: #B547FF;
        border: 1px solid rgba(181, 71, 255, 0.3);
    }
</style>
