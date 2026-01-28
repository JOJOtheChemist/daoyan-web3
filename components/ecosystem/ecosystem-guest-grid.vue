<template>
	<view class="guest-grid-container">
		<!-- Loading skeleton -->
		<view v-if="loading" class="guest-grid">
			<view v-for="i in 12" :key="'sk-'+i" class="guest-card skeleton">
				<view class="sk-avatar sk-bg"></view>
				<view class="guest-info">
					<view class="sk-cat sk-bg"></view>
					<view class="sk-name sk-bg"></view>
				</view>
			</view>
		</view>

		<!-- Actual guests grid -->
		<view v-else class="guest-grid">
			<view 
				v-for="(item, index) in guests" 
				:key="item._id || index" 
				class="guest-card" 
				:class="'guest-bg-' + ((index % 4) + 1)" 
				@click="goToUserProfile(item)"
			>
				<image v-if="item.avatar" :src="item.avatar" class="guest-avatar" mode="aspectFill"></image>
				<view class="gradient-overlay"></view>
				
				<view class="guest-info">
					<!-- 1. Title (Colorful, Top, 3-line limit) -->
					<text class="guest-title-desc" :class="['text-neon', 'text-cyan', 'text-hot'][index % 3]" v-if="item.title">{{ item.title }}</text>
					
					<!-- 2. Tags (Multiple, Middle) -->
					<view class="id-tags-grid" v-if="item.identities && item.identities.length">
						<text v-for="(tag, tidx) in item.identities" :key="tidx" class="id-tag-mini">{{ tag }}</text>
					</view>
					
					<!-- 3. Name & Rating (Bottom) -->
					<view class="name-row">
						<text class="guest-name">{{ item.name }}</text>
						<view class="rating-inline" v-if="shouldShowScore(item)">
							<text class="mini-star">★</text>
							<text class="mini-score">{{ item.score }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightGuestGrid',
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
		shouldShowScore(item) {
			if (!item.score) return false;
			const s = String(item.score);
			// Show if it's not strictly zero/empty
			return s !== '0' && s !== '0.0' && s !== '';
		},
		goToUserProfile(item) {
			if (!item || !item._id) return;
			
			// If it's a product (indicated by type or presence in products tab)
			if (item.type === 'product') {
				uni.navigateTo({
					url: `/pages/product-detail/product-detail?id=${item._id}`
				});
				return;
			}
			
			// Default to user profile
			uni.navigateTo({
				url: `/pages/user-profile/user-profile?id=${item._id}`
			});
		}
	}
}
</script>

<style scoped>
.guest-grid-container {
	padding: 16px;
	background-color: transparent;
}

.guest-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 12px;
}

.guest-card {
	width: 100%;
	aspect-ratio: 0.67; /* 2:3 ratio for portrait cards */
	border-radius: 16px;
	overflow: hidden;
	position: relative;
	background-color: #1c1c1e;
}

.guest-avatar {
	width: 100%;
	height: 100%;
	position: absolute;
	top: 0;
	left: 0;
	z-index: 0;
}

.guest-bg-1 {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.guest-bg-2 {
	background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.guest-bg-3 {
	background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.guest-bg-4 {
	background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.gradient-overlay {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: linear-gradient(to top, #000000, transparent, transparent);
	z-index: 1;
}

.guest-info {
	position: absolute;
	bottom: 8px;
	left: 8px;
	right: 8px;
	display: flex;
	flex-direction: column;
	z-index: 2;
}

.guest-category {
	font-size: 8px;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.05em;
	margin-bottom: 2px;
}

.id-tags-grid {
	margin-top: 6px;
	margin-bottom: 6px;
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	max-height: 32px; /* Limit to approx 2 lines */
	overflow: hidden;
}

.id-tag-mini {
	font-size: 8px;
	background: #F9C830;
	color: #000;
	padding: 0 4px;
	border-radius: 2px;
	font-weight: 800;
}

.guest-title-desc {
	font-size: 8px;
	font-weight: 700;
	line-height: 1.3;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	text-overflow: ellipsis;
	text-transform: uppercase;
	letter-spacing: 0.05em;
	color: #FFFFFF; /* Default to white for visibility on black background */
}

.guest-name {
	font-size: 13px;
	font-weight: 900;
	color: white;
	line-height: 1.2;
}

.text-neon { color: #F9C830; }
.text-cyan { color: #00F0FF; }
.text-hot { color: #FF2E93; }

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

.name-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
}

.guest-name {
	font-size: 13px;
	font-weight: 900;
	color: white;
	line-height: 1.2;
	flex: 1;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	margin-right: 4px;
}

.rating-inline {
	display: flex;
	align-items: center;
	gap: 2px;
	background: rgba(255, 255, 255, 0.1);
	padding: 1px 4px;
	border-radius: 4px;
}

.mini-star {
	font-size: 9px;
	color: #FFD700;
}

.mini-score {
	font-size: 9px;
	color: #F9C830;
	font-weight: 700;
}

.sk-avatar {
	width: 100%;
	height: 100%;
}

.sk-cat {
	height: 8px;
	width: 30px;
	border-radius: 2px;
	margin-bottom: 4px;
}

.sk-name {
	height: 11px;
	width: 50px;
	border-radius: 2px;
}

.guest-card.skeleton {
	background: #1a1a1a;
	border: 1px solid rgba(255, 255, 255, 0.02);
}
</style>
