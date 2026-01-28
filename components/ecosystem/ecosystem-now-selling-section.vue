<template>
	<view class="now-selling-section">
		<view class="section-header">
			<view class="title-row">
				<text class="title">热门派对</text>
				<view class="pulse-dot"></view>
			</view>
		</view>
		
		<scroll-view class="activities-scroll" scroll-x="true" enable-flex="true" show-scrollbar="false">
			<view class="activity-inner">
				<!-- Skeleton State -->
				<template v-if="loading || activities.length === 0">
					<view v-for="i in 3" :key="'sk-'+i" class="activity-card skeleton">
						<view class="activity-img-wrap sk-bg"></view>
						<view class="activity-info">
							<view class="sk-title sk-bg"></view>
							<view class="sk-desc sk-bg"></view>
							<view class="sk-meta sk-bg"></view>
						</view>
					</view>
				</template>

				<!-- Activities from DB -->
				<template v-else>
					<block v-for="(item, index) in activities" :key="item._id || index">
						<ecosystem-home-card-review 
							v-if="isActivityEnded(item) || item.status === 3"
							:item="item" 
							:index="index"
							@click="$emit('click', index); goToActivityDetail(index)" 
						/>
						<ecosystem-home-card-active 
							v-else
							:item="item" 
							:index="index"
							@click="$emit('click', index); goToActivityDetail(index)" 
						/>
					</block>
				</template>
				
				<view v-if="!loading && activities.length === 0" class="empty-state">
					<text>暂无热门活动</text>
				</view>
				
				<view style="width: 16px; flex-shrink: 0;"></view> <!-- Padding right -->
			</view>
		</scroll-view>
	</view>
</template>

<script>
	/**
	 * Extracted from Hero component.
	 */
	import EcosystemHomeCardActive from '@/components/ecosystem/items/ecosystem-home-card-active.vue'
	import EcosystemHomeCardReview from '@/components/ecosystem/items/ecosystem-home-card-review.vue'

	export default {
		name: 'EcosystemNowSellingSection',
		components: {
			EcosystemHomeCardActive,
			EcosystemHomeCardReview
		},
		props: {
			activities: {
				type: Array,
				default: () => []
			},
			loading: {
				type: Boolean,
				default: false
			}
		},
		methods: {
		goToActivityDetail(index) {
			const activity = this.activities[index]
			if (!activity) return

			const isEnded = this.isActivityEnded(activity)

			// 兼容处理：如果是已结束状态，跳转到回顾页
			if (isEnded || activity.status === 3) {
				uni.navigateTo({
					url: `/pages/event-review/index?id=${activity._id}`
				})
				return
			}
			uni.navigateTo({
				url: `/pages/activity-detail/activity-detail?id=${activity._id}`
			})
		},
		// 解析活动时间字符串
		parseActivityTime(rawTime) {
			if (!rawTime) return null
			
			// 移除所有空格
			const cleaned = rawTime.replace(/\s+/g, '')
			
			// 尝试匹配不同格式
			// 格式1: "2024.11.16"
			let match = cleaned.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/)
			if (match) {
				return new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]))
			}
			
			// 格式2: "2024年11月23日"
			match = cleaned.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/)
			if (match) {
				return new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]))
			}
			
			// 格式3: "2025年01月04日14:00~16:00"
			match = cleaned.match(/(\d{4})年(\d{1,2})月(\d{1,2})日(\d{1,2}):(\d{2})/)
			if (match) {
				return new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]), 
							  parseInt(match[4]), parseInt(match[5]))
			}
			
			return null
		},
		// 判断活动是否已结束
		isActivityEnded(activity) {
			if (!activity) return false // Safeguard against null/undefined
			const now = Date.now()

			// 1. 优先使用 end_date (由 DB 自动生成或手动设置)
			if (activity.end_date) {
				// 确保转为 Date 对象进行比较，兼容不同格式
				const endDate = new Date(activity.end_date).getTime()
				return endDate < now
			}

			// 2. 如果只有 start_date
			if (activity.start_date) {
				const startDate = new Date(activity.start_date).getTime()
				// 如果已经过了开始时间 24 小时，暂认为结束（兜底逻辑）
				return startDate < (now - 24 * 3600 * 1000)
			}

			// 3. 检查 raw_time (历史遗留格式)
			if (activity.raw_time) {
				const activityDate = this.parseActivityTime(activity.raw_time)
				if (activityDate) {
					const activityTimestamp = activityDate.getTime()
					return activityTimestamp < (now - 24 * 3600 * 1000)
				}
			}
			
			// 4. 最后依赖 status 字段
			return activity.status === 3
		},
		getBtnClass(item) {
			if (this.isActivityEnded(item) || item.status === 3) {
				return 'btn-outline-lime'
			}
			if (item.price === 0) {
				return 'btn-lime'
			}
			return ''
		}
	}
}
</script>

<style scoped>
	.now-selling-section {
		width: 100%;
		position: relative;
		z-index: 20;
		/* Critical: Overlap hero image. Reduced to -80px to clear the Hero Text (bottom: 90px) */
		margin-top: -80px; 
		/* Critical: Push content below down */
        padding-bottom: 12px;
		padding-left: 16px;
	}

	.section-header {
		display: flex;
		align-items: center;
		padding: 0 8px;
		margin-bottom: 4px;
	}
	
	.title-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	
	.title {
		font-weight: 700;
		font-size: 16px;
		color: #F1F1F1;
	}
	
	.pulse-dot {
		width: 8px;
		height: 8px;
		background-color: #ef4444; /* Red pulse */
		border-radius: 50%;
		animation: pulse 2s infinite;
	}
	
	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.5; }
	}

	.activities-scroll {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		height: 260px;
		padding-top: 0;
	}

	.activity-inner {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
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
		height: 18px;
		width: 80%;
		border-radius: 4px;
		margin-bottom: 8px;
	}

	.sk-desc {
		height: 14px;
		width: 100%;
		border-radius: 4px;
		margin-bottom: 4px;
	}

	.sk-meta {
		height: 12px;
		width: 50%;
		border-radius: 4px;
	}

	.activity-card.skeleton {
		background: #1a1a1a;
	}
</style>
