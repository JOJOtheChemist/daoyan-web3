<template>
	<view class="item-footer">
		<view class="user-section" v-if="showUser" @click.stop="goToProfile">
			<image :src="userAvatar" class="avatar-sm" mode="aspectFill"></image>
			<view class="name-time">
				<text class="username-sm">{{ userName }}</text>
				<text class="time-sm">{{ time }}</text>
			</view>
		</view>
		<view 
			v-else-if="time" 
			class="time-only"
		>
			<text class="time-sm">{{ time }}</text>
		</view>
		<view class="spacer" v-else></view>
		<view 
			class="like-box" 
			v-if="likes !== undefined" 
			@click.stop="handleLike"
			:class="{ 'is-liked': isLiked }"
		>
			<text class="like-icon">{{ isLiked ? '❤️' : '❤' }}</text>
			<text class="like-count">{{ displayLikes }}</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightItemFooter',
	props: {
		userId: {
			type: [String, Number],
			default: ''
		},
		userAvatar: {
			type: String,
			default: ''
		},
		userName: {
			type: String,
			default: ''
		},
		time: {
			type: String,
			default: ''
		},
		showUser: {
			type: Boolean,
			default: true
		},
		likes: {
			type: [String, Number],
			default: 0
		}
	},
	data() {
		return {
			isLiked: false,
			localLikes: Number(this.likes)
		}
	},
	computed: {
		displayLikes() {
			return this.localLikes;
		}
	},
	methods: {
		goToProfile() {
			uni.navigateTo({
				url: '/pages/user-profile/user-profile' + (this.userId ? '?id=' + this.userId : '')
			});
		},
		handleLike() {
			this.isLiked = !this.isLiked;
			if (this.isLiked) {
				this.localLikes++;
				uni.vibrateShort();
			} else {
				this.localLikes--;
			}
			this.$emit('like', { 
				isLiked: this.isLiked, 
				count: this.localLikes 
			});
		}
	}
}
</script>

<style scoped>
.item-footer {
	padding: 0 12px 8px;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.user-section {
	display: flex;
	align-items: center;
	gap: 6px;
}

.avatar-sm {
	width: 20px;
	height: 20px;
	border-radius: 50%;
	background: #222;
}

.name-time {
	display: flex;
	flex-direction: column;
}

.username-sm {
	font-size: 10px;
	color: #94A3B8;
	font-weight: 500;
}

.time-sm {
	font-size: 8px;
	color: #64748B;
}

.like-box {
	display: flex;
	align-items: center;
	gap: 4px;
	padding: 4px 8px;
	margin-right: -8px;
	border-radius: 20px;
	transition: all 0.2s ease;
}

.like-box:active {
	background: rgba(244, 63, 94, 0.1);
	transform: scale(0.9);
}

.like-icon {
	color: #94A3B8;
	font-size: 12px;
	transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.is-liked .like-icon {
	color: #f43f5e;
	transform: scale(1.2);
}

.like-count {
	font-size: 11px;
	color: #94A3B8;
	font-weight: 600;
}

.is-liked .like-count {
	color: #f43f5e;
}
</style>
