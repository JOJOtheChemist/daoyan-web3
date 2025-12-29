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
	background: #121212;
	border-radius: 48rpx;
	padding: 40rpx;
	margin-bottom: 32rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
	border: 1px solid rgba(255, 255, 255, 0.05);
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
	border: 4rpx solid rgba(255, 255, 255, 0.1);
	box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.2);
}

.inst-info {
	flex: 1;
}

.inst-name {
	font-size: 32rpx;
	font-weight: 700;
	margin-bottom: 8rpx;
	color: #F1F1F1;
}

.inst-role {
	font-size: 22rpx;
	color: rgba(241, 241, 241, 0.6);
	display: block;
	margin-bottom: 12rpx;
}

.inst-stats {
	display: flex;
	gap: 20rpx;
}

.stat-item {
	font-size: 20rpx;
	color: rgba(241, 241, 241, 0.5);
	background: rgba(255, 255, 255, 0.05);
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
}

.stat-score {
	color: #CCFF00;
	font-weight: 700;
}

.btn-follow {
	background: #CCFF00;
	color: #121212;
	border: none;
	padding: 12rpx 28rpx;
	border-radius: 99rpx;
	font-size: 24rpx;
	font-weight: 700;
	box-shadow: 0 8rpx 20rpx rgba(204, 255, 0, 0.1);
}

.btn-follow::after {
	border: none;
}

.btn-follow.followed {
	background: rgba(255, 255, 255, 0.1);
	color: rgba(241, 241, 241, 0.5);
}
</style>
