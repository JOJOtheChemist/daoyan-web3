<template>
	<view class="item-user" :class="{ 'is-small': isSmall }" @click.stop="goToProfile">
		<image :src="avatar" class="avatar" mode="aspectFill"></image>
		<view class="user-meta">
			<text class="username">{{ name }}</text>
			<text v-if="time" class="time">{{ time }}</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightItemUser',
	props: {
		userId: {
			type: [String, Number],
			default: ''
		},
		avatar: {
			type: String,
			default: ''
		},
		name: {
			type: String,
			default: ''
		},
		time: {
			type: String,
			default: ''
		},
		isSmall: {
			type: Boolean,
			default: false
		}
	},
	methods: {
		goToProfile() {
			uni.navigateTo({
				url: '/pages/user-profile/user-profile' + (this.userId ? '?id=' + this.userId : '')
			});
		}
	}
}
</script>

<style scoped>
.item-user {
	display: flex;
	align-items: center;
	gap: 8px;
}

.avatar {
	width: 24px;
	height: 24px;
	border-radius: 50%;
	border: 1px solid rgba(255, 255, 255, 0.1);
}

.user-meta {
	display: flex;
	flex-direction: column;
}

.username {
	font-size: 11px;
	color: #94a3b8;
	font-weight: 500;
}

.time {
	font-size: 8px;
	color: #64748b;
}

/* Small Variant */
.is-small .avatar {
	width: 20px;
	height: 20px;
}

.is-small .username {
	font-size: 10px;
}
</style>
