<template>
	<view class="guest-list-container">
		<!-- Loading skeleton -->
		<view v-if="loading" class="guest-list">
			<view v-for="i in 5" :key="'sk-'+i" class="guest-card skeleton">
				<view class="guest-header">
					<view class="guest-avatar sk-bg"></view>
					<view class="guest-meta">
						<view class="sk-name sk-bg"></view>
						<view class="sk-role sk-bg"></view>
					</view>
				</view>
				<view class="guest-quote sk-bg" style="height: 40px; border: none;"></view>
			</view>
		</view>

		<!-- Actual guests list -->
		<view v-else class="guest-list">
			<view 
				v-for="(item, index) in guests" 
				:key="item._id || index" 
				class="guest-card" 
				@click="goToUserProfile(item)"
			>
				<view class="guest-header">
					<image v-if="item.avatar" :src="item.avatar" class="guest-avatar" mode="aspectFill"></image>
					<view class="guest-meta">
						<text class="guest-name">{{ item.name }}</text>
						<text class="guest-role">{{ item.title }}</text>
					</view>
				</view>
				<view class="guest-quote" v-if="item.quote">
					<text class="quote-mark start">"</text>
					<text class="quote-text">{{ item.quote }}</text>
					<text class="quote-mark end">"</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightGuestList',
	props: {
		guests: {
			type: Array,
			default: () => []
		},
		loading: {
			type: Boolean,
			default: false
		}
	},
	methods: {
		goToUserProfile(item) {
			if (!item || !item._id) return
			uni.navigateTo({
				url: `/pages/user-profile/user-profile?id=${item._id}`
			})
		}
	}
}
</script>

<style scoped>
.guest-list-container {
	padding: 16px;
	background-color: transparent;
}

.guest-list {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.guest-card {
	background-color: #2c2c2e;
	border-radius: 16px;
	padding: 12px;
	border: 1px solid rgba(255, 255, 255, 0.05);
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.guest-header {
	display: flex;
	align-items: center;
	gap: 12px;
}

.guest-avatar {
	width: 48px;
	height: 48px;
	border-radius: 50%;
	border: 1px solid rgba(255, 255, 255, 0.2);
}

.guest-meta {
	display: flex;
	flex-direction: column;
	flex: 1;
}

.guest-name {
	font-size: 15px;
	font-weight: 700;
	color: #F1F1F1;
}

.guest-role {
	font-size: 11px;
	color: #9ca3af;
	margin-top: 2px;
}

.guest-quote {
	background-color: rgba(0, 0, 0, 0.3);
	border-radius: 12px;
	padding: 10px 12px;
	display: flex;
	position: relative;
	overflow: hidden;
}

.quote-mark {
	font-family: serif;
	font-size: 18px;
	color: #CCFF00;
	line-height: 1;
	opacity: 0.6;
	height: 14px;
}

.quote-mark.start {
	margin-right: 4px;
	align-self: flex-start;
}

.quote-mark.end {
	margin-left: 4px;
	align-self: flex-end;
	margin-top: 4px;
}

.quote-text {
	font-size: 11px;
	color: #d1d5db;
	line-height: 1.6;
	flex: 1;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 3;
	overflow: hidden;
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

.guest-card.skeleton {
	background-color: #1a1a1a;
	border: 1px solid rgba(255, 255, 255, 0.02);
}

.guest-card.skeleton .guest-avatar {
	border: none;
}

.sk-name {
	height: 15px;
	width: 80px;
	border-radius: 4px;
	margin-bottom: 6px;
}

.sk-role {
	height: 11px;
	width: 60px;
	border-radius: 2px;
}
</style>
