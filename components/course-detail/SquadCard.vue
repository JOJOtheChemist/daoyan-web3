<template>
	<view class="squad-card" @tap="handleJoin">
		<view class="squad-left">
			<view class="squad-title">{{ title }}</view>
			<view class="squad-desc">{{ description }}</view>
		</view>
		<view class="squad-right">
			<view class="squad-avatars">
				<image 
					v-for="(avatar, index) in avatars" 
					:key="index"
					:src="avatar" 
					class="sa-img"
				></image>
			</view>
			<button class="btn-join">立即加入</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'SquadCard',
	props: {
		title: {
			type: String,
			default: '⚡️ 学习小队 · 差1人成团'
		},
		description: {
			type: String,
			default: '加入 @Monica 的小队，一起打卡返学费'
		},
		avatars: {
			type: Array,
			default: () => [
				'https://api.dicebear.com/7.x/avataaars/svg?seed=Monica',
				'https://api.dicebear.com/7.x/avataaars/svg?seed=User2'
			]
		}
	},
	methods: {
		handleJoin() {
			this.$emit('join');
		}
	}
}
</script>

<style scoped>
.squad-card {
	background: linear-gradient(90deg, #1E1E1E 0%, #121212 100%);
	color: #FFFFFF;
	padding: 32rpx;
	border-radius: 40rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 32rpx;
	box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.4);
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.squad-left {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
	flex: 0 0 280rpx;
	max-width: 280rpx;
}

.squad-title {
	font-size: 26rpx;
	font-weight: 700;
	color: #CCFF00;
}

.squad-desc {
	font-size: 22rpx;
	opacity: 0.8;
}

.squad-right {
	display: flex;
	align-items: center;
	gap: 16rpx;
	flex-shrink: 0;
}

.squad-avatars {
	display: flex;
	padding-left: 20rpx;
}

.sa-img {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	border: 4rpx solid #121212;
	margin-left: -20rpx;
}

.btn-join {
	background: #CCFF00;
	color: #121212;
	border: none;
	padding: 12rpx 24rpx;
	border-radius: 99rpx;
	font-size: 22rpx;
	font-weight: 700;
	white-space: nowrap;
	box-shadow: 0 8rpx 20rpx rgba(204, 255, 0, 0.1);
}

.btn-join::after {
	border: none;
}
</style>
