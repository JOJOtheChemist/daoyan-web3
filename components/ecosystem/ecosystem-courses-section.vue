<template>
	<view class="course-section">
		<view class="section-header">
			<view class="title">实战训练营</view>
			<view class="subtitle">从零到一掌握 AI 实战技能</view>
		</view>

		<scroll-view class="course-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<view class="course-grid">
				<!-- Skeleton State -->
				<template v-if="loading || courses.length === 0">
					<view v-for="i in 4" :key="'sk-'+i" class="course-item skeleton">
						<view class="course-thumb sk-bg"></view>
						<view class="course-info">
							<view class="sk-title sk-bg"></view>
							<view class="sk-desc sk-bg"></view>
						</view>
					</view>
				</template>

				<!-- Courses from DB -->
				<template v-else>
					<view v-for="(item, index) in courses" :key="item._id || index" 
						class="course-item" @click="goToCourseDetail(index)">
						<view class="course-thumb" :class="item.cover_style || 'mj-grad'">
							<image v-if="item.cover_image" :src="item.cover_image" class="thumb-img" mode="aspectFill"></image>
						</view>
						<view class="course-info">
							<view class="c-title">{{ item.title }}</view>
							<text class="c-desc">{{ item.description }}</text>
							<view class="price-row">
								<text class="c-price" :class="{secondary: item.price_type !== 'free'}">
									{{ item.price_text }}
								</text>
							</view>
						</view>
						<view class="btn-action" :class="{secondary: item.price_type !== 'free'}">
							{{ item.action_text || '学习' }}
						</view>
					</view>
				</template>
                
                <view style="width: 16px; height: 100%; flex-shrink: 0;"></view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'NightCoursesSection',
		props: {
			courses: {
				type: Array,
				default: () => []
			},
			loading: {
				type: Boolean,
				default: false
			}
		},
		methods: {
			goToCourseDetail(index) {
				const item = this.courses[index]
				if (!item) return
				uni.navigateTo({
					url: `/pages/course-detail/course-detail?id=${item._id}`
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
		position: relative;
		overflow: hidden;
	}

	.thumb-img {
		width: 100%;
		height: 100%;
		border-radius: 12px;
	}
    
    .mj-grad { background: linear-gradient(135deg, #f0abfc, #B547FF); }
    .agent-grad { background: linear-gradient(135deg, #F9C830, #3b82f6); }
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
		color: #F9C830;
	}
    
    .c-price.secondary {
        color: #B547FF;
    }

	.btn-action {
		font-size: 10px;
		padding: 4px 12px;
		border-radius: 50px;
		background: #F9C830;
		color: #000;
		font-weight: 700;
        flex-shrink: 0;
	}
    
    .btn-action.secondary {
        background: rgba(181, 71, 255, 0.1);
        color: #B547FF;
        border: 1px solid rgba(181, 71, 255, 0.3);
    }
	
	/* Skeleton Styles */
	.sk-bg {
		background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 37%, #1a1a1a 63%);
		background-size: 400% 100%;
		animation: skeleton-loading 1.4s ease infinite;
	}

	@keyframes skeleton-loading {
		0% { background-position: 100% 50%; }
		100% { background-position: 0 50%; }
	}

	.sk-title {
		height: 16px;
		width: 60%;
		border-radius: 4px;
		margin-bottom: 8px;
	}

	.sk-desc {
		height: 12px;
		width: 40%;
		border-radius: 4px;
	}

	.course-item.skeleton {
		border: 1px solid rgba(255, 255, 255, 0.02);
	}
</style>
