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
				@tap="goToUserProfile(item)"
			>
				<view class="guest-header">
					<image v-if="item.avatar" :src="item.avatar" class="guest-avatar" mode="aspectFill"></image>
					<view class="guest-meta">
						<view class="guest-name-row">
							<text class="guest-name">{{ item.name }}</text>
							<text v-if="processItemTags(item).badge" class="v-badge">{{ processItemTags(item).badge }}</text>
						</view>
						<view class="identity-tags" v-if="processItemTags(item).tags.length">
							<text v-for="(tag, tidx) in processItemTags(item).tags" :key="tidx" class="id-tag">{{ tag }}</text>
						</view>
					</view>
				</view>
				<!-- Bio section matching profile card -->
				<view class="guest-info-body" v-if="item.bio">
					<text class="info-text">{{ item.bio }}</text>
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
		// 统一标签处理逻辑，与个人中心对齐
		processItemTags(item) {
			const identities = item.identities || [];
			return {
				badge: identities[0] || item.title || '',
				tags: identities.slice(1)
			}
		},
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

.guest-name-row {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-bottom: 4px;
}

.guest-name {
	font-size: 15px;
	font-weight: 800;
	color: #F1F1F1;
}

.v-badge {
	background: rgba(204, 255, 0, 0.15);
	color: #F9C830;
	font-size: 10px;
	padding: 2px 8px;
	border-radius: 4px;
	font-weight: 700;
	border: 1px solid rgba(204, 255, 0, 0.3);
}

.identity-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	margin-top: 4px;
}

.id-tag {
	font-size: 10px;
	padding: 2px 8px;
	background: rgba(204, 255, 0, 0.1);
	color: #F9C830;
	border: 1px solid rgba(204, 255, 0, 0.2);
	border-radius: 4px;
	font-weight: 500;
}

.guest-info-body {
	background-color: rgba(0, 0, 0, 0.3);
	border-radius: 12px;
	padding: 8px 12px;
	display: flex;
}

.info-text {
	font-size: 11px;
	color: #d1d5db;
	line-height: 1.5;
	flex: 1;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 3;
	overflow: hidden;
	text-overflow: ellipsis;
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
