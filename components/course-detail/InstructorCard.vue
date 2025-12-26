<template>
	<view class="card">
		<view class="instructor-box">
			<image :src="instructor.avatar" class="inst-avatar"></image>
			<view class="inst-info">
				<view class="inst-name">{{ instructor.name }}</view>
				<text class="inst-role">{{ instructor.role }}</text>
				<view class="inst-stats">
					<text class="stat-item">
						<text class="stat-score">{{ instructor.rating }}</text> 评分
					</text>
					<text class="stat-item">
						<text class="stat-score">{{ instructor.students }}</text> 学员
					</text>
				</view>
			</view>
			<button 
				class="btn-follow" 
				:class="{ followed: isFollowed }"
				@tap="handleFollow"
			>
				{{ isFollowed ? '已关注' : '+ 关注' }}
			</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'InstructorCard',
	props: {
		instructor: {
			type: Object,
			default: () => ({
				avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
				name: 'David Li',
				role: '前阿里品牌设计专家 / 10年实战',
				rating: '4.9',
				students: '8k+'
			})
		}
	},
	data() {
		return {
			isFollowed: false
		}
	},
	methods: {
		handleFollow() {
			this.isFollowed = !this.isFollowed;
			this.$emit('follow', this.isFollowed);
		}
	}
}
</script>

<style scoped>
.card {
	background: #FFFFFF;
	border-radius: 48rpx;
	padding: 40rpx;
	margin-bottom: 32rpx;
	box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.02);
}

.instructor-box {
	display: flex;
	align-items: center;
	gap: 24rpx;
}

.inst-avatar {
	width: 112rpx;
	height: 112rpx;
	border-radius: 50%;
	border: 4rpx solid #FFFFFF;
	box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.05);
}

.inst-info {
	flex: 1;
}

.inst-name {
	font-size: 32rpx;
	font-weight: 700;
	margin-bottom: 8rpx;
	color: #1F2937;
}

.inst-role {
	font-size: 22rpx;
	color: #6B7280;
	display: block;
	margin-bottom: 12rpx;
}

.inst-stats {
	display: flex;
	gap: 20rpx;
}

.stat-item {
	font-size: 20rpx;
	color: #4B5563;
	background: #F3F4F6;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
}

.stat-score {
	color: #F59E0B;
	font-weight: 700;
}

.btn-follow {
	background: #C4F82B;
	color: #1F2937;
	border: none;
	padding: 12rpx 28rpx;
	border-radius: 99rpx;
	font-size: 24rpx;
	font-weight: 700;
}

.btn-follow::after {
	border: none;
}

.btn-follow.followed {
	background: #EEEEEE;
	color: #999999;
}
</style>
