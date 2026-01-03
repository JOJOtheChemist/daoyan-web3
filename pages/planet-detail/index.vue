<template>
	<view class="planet-detail-page">
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
		</view>
		<view class="detail-header" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="header-content">
				<view class="back-btn-pill" @click="goBack">
					<view class="back-arrow"></view>
				</view>
				<view class="header-center">
					<text class="header-title">{{ detail.userName }}</text>
				</view>
				<view class="header-right"></view>
			</view>
		</view>

		<scroll-view class="detail-scroll" scroll-y="true">
			<view class="scroll-inner">
				<!-- Image Swiper Section (Instagram Style) -->
				<view class="swiper-container" v-if="detail.images && detail.images.length > 0">
					<swiper 
						class="image-swiper" 
						circular 
						:indicator-dots="detail.images.length > 1"
						indicator-active-color="#CCFF00"
						indicator-color="rgba(255, 255, 255, 0.3)"
					>
						<swiper-item v-for="(img, idx) in detail.images" :key="idx">
							<image :src="img" mode="aspectFill" class="swiper-img" @click="previewImage(idx)"></image>
						</swiper-item>
					</swiper>
				</view>
				<!-- Fallback for single topImage if images array is not present -->
				<view class="swiper-container" v-else-if="detail.topImage">
					<image :src="detail.topImage" mode="widthFix" class="content-img-fallback" @click="previewImage(0)"></image>
				</view>

				<!-- User Info Section -->
				<view class="user-info-section">
					<night-item-user 
						:avatar="detail.userAvatar" 
						:name="detail.userName" 
						:time="detail.time"
						:user-id="detail.userId"
					/>
					<button class="follow-btn">关注</button>
				</view>

				<!-- Text Content Section -->
				<view class="content-box">
					<text class="content-text">{{ detail.content }}</text>
					<view class="tags-row" v-if="detail.tags">
						<text class="tag-item" v-for="tag in detail.tags" :key="tag">#{{ tag }}</text>
					</view>
				</view>

				<!-- Optional Linked Event -->
				<view class="event-ref-section" v-if="detail.linkedEvent">
					<night-item-linked-event 
						:thumb="detail.linkedEvent.thumb"
						:name="detail.linkedEvent.name"
						:date="detail.linkedEvent.date"
					/>
				</view>

				<!-- Interaction Stats Bar -->
				<view class="stats-bar">
					<view class="stat-item">
						<text class="stat-val">{{ detail.likes }}</text>
						<text class="stat-label">赞</text>
					</view>
					<view class="stat-item">
						<text class="stat-val">{{ comments.length }}</text>
						<text class="stat-label">评论</text>
					</view>
				</view>

				<!-- Comments Section -->
				<view class="comments-section">
					<view class="section-title">全部评论 ({{ comments.length }})</view>
					
					<view class="comment-list" v-if="comments.length > 0">
						<view class="comment-group" v-for="(comment, index) in comments" :key="index">
							<!-- Main Comment -->
							<view class="comment-item">
								<image 
									:src="comment.avatar" 
									class="comment-avatar" 
									mode="aspectFill"
									@click="goToProfile(comment.id)"
								></image>
								<view class="comment-body">
									<view class="comment-header">
										<text class="comment-user" @click="goToProfile(comment.id)">{{ comment.name }}</text>
										<text class="comment-time">{{ comment.time }}</text>
									</view>
									<text class="comment-text">{{ comment.text }}</text>
									<view class="comment-actions">
										<view class="action-btn">
											<text class="action-icon">❤</text>
											<text class="action-count">{{ comment.likes || 0 }}</text>
										</view>
										<text class="reply-btn">回复</text>
									</view>
								</view>
							</view>

							<!-- Nested Replies -->
							<view class="replies-container" v-if="comment.replies && comment.replies.length > 0">
								<!-- Preview of first few replies or "Expand" button -->
								<view class="replies-list" v-if="comment.isExpanded">
									<view class="reply-item" v-for="(reply, rIdx) in comment.replies" :key="rIdx">
										<image 
											:src="reply.avatar" 
											class="reply-avatar" 
											mode="aspectFill"
											@click="goToProfile(reply.id)"
										></image>
										<view class="reply-body">
											<view class="reply-header">
												<view class="reply-user-wrap">
													<text class="reply-user" @click="goToProfile(reply.id)">{{ reply.name }}</text>
													<template v-if="reply.replyTo">
														<text class="reply-to-text">回复</text>
														<text class="reply-user" @click="goToProfile(reply.replyToId)">{{ reply.replyTo }}</text>
													</template>
												</view>
												<text class="reply-time">{{ reply.time }}</text>
											</view>
											<text class="reply-text">{{ reply.text }}</text>
											<view class="reply-actions">
												<view class="action-btn">
													<text class="action-icon">❤</text>
													<text class="action-count">{{ reply.likes || 0 }}</text>
												</view>
												<text class="reply-btn-sm">回复</text>
											</view>
										</view>
									</view>
									<view class="collapse-btn" @click="toggleReplies(index)">
										<view class="expand-line"></view>
										<text class="expand-text">收起</text>
										<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="expand-icon rotate-180">
											<polyline points="6 9 12 15 18 9"></polyline>
										</svg>
									</view>
								</view>
								
								<!-- Expand Bar -->
								<view class="expand-bar" @click="toggleReplies(index)" v-if="!comment.isExpanded">
									<view class="expand-line"></view>
									<text class="expand-text">展开 {{ comment.replies.length }} 条回复</text>
									<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="expand-icon">
										<polyline points="6 9 12 15 18 9"></polyline>
									</svg>
								</view>
							</view>
						</view>
					</view>
					
					<view class="empty-comments" v-else>
						<text>还没有评论，快来抢沙发吧 ✨</text>
					</view>
				</view>
				
				<!-- Bottom Padding -->
				<view style="height: 120px;"></view>
			</view>
		</scroll-view>

		<!-- Bottom Floating Input Bar -->
		<view class="floating-input-bar" :style="{ paddingBottom: safeBottom + 'px' }">
			<view class="input-wrap">
				<input 
					class="comment-input" 
					placeholder="说点什么吧..." 
					v-model="inputContent"
					@confirm="submitComment"
				/>
			</view>
			<view class="action-group">
				<view class="icon-btn" @click="handleLikeDetail">
					<text class="btn-icon" :class="{ active: isLiked }">{{ isLiked ? '❤️' : '❤' }}</text>
				</view>
				<view class="icon-btn" @click="submitComment">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#CCFF00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<line x1="22" y1="2" x2="11" y2="13"></line>
						<polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
					</svg>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import NightItemUser from '@/components/night/items/night-item-user.vue';
import NightItemLinkedEvent from '@/components/night/items/night-item-linked-event.vue';

export default {
	components: {
		NightItemUser,
		NightItemLinkedEvent
	},
	data() {
		const sys = uni.getSystemInfoSync();
		return {
			statusBarHeight: sys.statusBarHeight,
			safeBottom: sys.safeAreaInsets.bottom || 20,
			isLiked: false,
			inputContent: '',
			detail: {
				id: null,
				userName: '',
				userAvatar: '',
				time: '',
				content: '',
				images: [],
				tags: [],
				likes: 0,
				linkedEvent: null
			},
			comments: []
		}
	},
	onLoad(options) {
		if (options.id) {
			this.loadDetail(options.id);
		}
	},
	methods: {
		async loadDetail(id) {
			const db = uniCloud.database();
			try {
				const res = await db.collection('dynamics,guest_profiles,activities')
					.doc(id)
					.field('content, images, likes, created_at, guest_id{name, title, avatar}, linked_event_id{title, start_date, cover_image}')
					.get();

				if (res.result.data.length > 0) {
					const item = res.result.data[0];
					const author = item.guest_id && item.guest_id[0] ? item.guest_id[0] : {};
					const event = item.linked_event_id && item.linked_event_id[0] ? item.linked_event_id[0] : null;

					this.detail = {
						id: item._id,
						userId: author._id,
						userName: author.name || '神秘用户',
						userAvatar: author.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest',
						time: this.formatTime(item.created_at),
						content: item.content,
						images: item.images || [],
						tags: [], // Tags currently not in DB schema, keep empty or parse from content
						likes: item.likes || 0,
						topImage: item.images && item.images.length > 0 ? item.images[0] : null,
						linkedEvent: event ? {
							name: event.title,
							thumb: event.cover_image,
							date: this.formatEventDate(event.start_date)
						} : null
					};
				}
			} catch (e) {
				console.error('Failed to load detail:', e);
				uni.showToast({ title: '加载失败', icon: 'none' });
			}
		},
		formatTime(timestamp) {
			if (!timestamp) return '';
			let ts = timestamp;
			if (typeof timestamp === 'object' && timestamp instanceof Date) ts = timestamp.getTime();
			
			const now = Date.now();
			const diff = now - ts;
			if (isNaN(diff)) {
				const date = new Date(timestamp);
				return !isNaN(date.getTime()) ? `${date.getMonth() + 1}.${date.getDate()}` : '';
			}
			if (diff < 86400000) return '今天';
			const date = new Date(ts);
			return `${date.getMonth() + 1}.${date.getDate()}`;
		},
		formatEventDate(timestamp) {
			if (!timestamp) return '';
			const date = new Date(timestamp);
			return `${date.getFullYear()}.${date.getMonth() + 1}`;
		},
		goBack() {
			uni.navigateBack();
		},
		goToProfile(userId) {
			uni.navigateTo({
				url: '/pages/user-profile/user-profile' + (userId ? '?id=' + userId : '')
			});
		},
		toggleReplies(index) {
			this.comments[index].isExpanded = !this.comments[index].isExpanded;
		},
		handleLikeDetail() {
			this.isLiked = !this.isLiked;
			if (this.isLiked) {
				this.detail.likes++;
				uni.vibrateShort();
			} else {
				this.detail.likes--;
			}
		},
		previewImage(current) {
			uni.previewImage({
				current: current,
				urls: this.detail.images || [this.detail.topImage]
			});
		},
		submitComment() {
			if (!this.inputContent.trim()) {
				uni.showToast({ title: '请输入评论内容', icon: 'none' });
				return;
			}
			
			const newComment = {
				name: '我', // Mock user
				avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Me',
				time: '刚刚',
				text: this.inputContent,
				likes: 0
			};
			
			this.comments.unshift(newComment);
			this.inputContent = '';
			uni.showToast({ title: '评论已发布', icon: 'success' });
		}
	}
}
</script>

<style>
page {
	background-color: #050505;
}
</style>

<style scoped>
.planet-detail-page {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	position: relative;
}

.fixed-bg {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 1;
	pointer-events: none;
	overflow: hidden;
}

.bg-orb {
	position: absolute;
	width: 600rpx;
	height: 600rpx;
	border-radius: 50%;
	filter: blur(150rpx);
	opacity: 0.15;
}

.bg-orb-1 {
	background: #CCFF00;
	top: 20%;
	right: -200rpx;
	animation: float 14s infinite ease-in-out;
}

.bg-orb-2 {
	background: #3A41C6;
	bottom: 10%;
	left: -200rpx;
	animation: float 18s infinite ease-in-out reverse;
}

@keyframes float {
	0%, 100% { transform: translate(0, 0); }
	50% { transform: translate(40rpx, -60rpx); }
}

/* Header */
.detail-header {
	position: sticky;
	top: 0;
	background: rgba(5, 5, 5, 0.2);
	backdrop-filter: blur(20px);
	z-index: 999;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.header-content {
	height: 48px;
	display: flex;
	align-items: center;
	padding: 0 16px;
	position: relative;
}

.back-btn-pill {
	width: 36px;
	height: 36px;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.2s ease;
	z-index: 10;
}

.back-btn-pill:active {
	background: rgba(204, 255, 0, 0.15);
	transform: scale(0.9);
}

.back-arrow {
	width: 10px;
	height: 10px;
	border-top: 2.5px solid #CCFF00;
	border-left: 2.5px solid #CCFF00;
	transform: rotate(-45deg);
}

.header-center {
	position: absolute;
	left: 0;
	right: 0;
	text-align: center;
	pointer-events: none;
}

.header-title {
	font-size: 16px;
	font-weight: 700;
	color: #F1F1F1;
}

.header-right {
	width: 40px;
}

/* Scroll Content */
.detail-scroll {
	flex: 1;
}

.scroll-inner {
	padding: 0;
}

/* Swiper Section */
.swiper-container {
	width: 100%;
	position: relative;
	background: #000;
}

.image-swiper {
	width: 100%;
	height: 375px; /* Square aspect ratio like IG */
}

.swiper-img {
	width: 100%;
	height: 100%;
}

.content-img-fallback {
	width: 100%;
	display: block;
}

/* User Section */
.user-info-section {
	padding: 16px;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.follow-btn {
	background: #CCFF00;
	color: #050505;
	font-size: 12px;
	font-weight: 700;
	padding: 4px 16px;
	border-radius: 99px;
	margin: 0;
	line-height: 1.6;
}

/* Content Box */
.content-box {
	padding: 0 16px 16px;
}

.content-text {
	font-size: 15px;
	color: #F1F1F1;
	line-height: 1.6;
	display: block;
	margin-bottom: 12px;
}

.tags-row {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}

.tag-item {
	font-size: 13px;
	color: #CCFF00;
	font-weight: 500;
}

.event-ref-section {
	padding: 0 16px;
	margin-bottom: 24px;
}

/* Stats Bar */
.stats-bar {
	display: flex;
	gap: 20px;
	padding: 0 16px 16px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
	margin-bottom: 20px;
}

.stat-item {
	display: flex;
	align-items: center;
	gap: 4px;
}

.stat-val {
	font-size: 14px;
	font-weight: 700;
	color: #F1F1F1;
}

.stat-label {
	font-size: 13px;
	color: #94a3b8;
}

/* Comments */
.comments-section {
	padding: 0 16px;
}

.section-title {
	font-size: 15px;
	font-weight: 700;
	color: #F1F1F1;
	margin-bottom: 20px;
}

.comment-group {
	margin-bottom: 24px;
}

.comment-item {
	display: flex;
	gap: 12px;
	margin-bottom: 12px;
}

.comment-avatar {
	width: 32px;
	height: 32px;
	border-radius: 50%;
	background: #222;
}

.comment-body {
	flex: 1;
}

.comment-header {
	display: flex;
	justify-content: space-between;
	margin-bottom: 4px;
}

.comment-user {
	font-size: 13px;
	font-weight: 600;
	color: #94a3b8;
}

.comment-time {
	font-size: 11px;
	color: #64748b;
}

.comment-text {
	font-size: 14px;
	color: #CBD5E1;
	line-height: 1.5;
	display: block;
	margin-bottom: 8px;
}

.comment-actions {
	display: flex;
	align-items: center;
	gap: 16px;
}

.reply-btn {
	font-size: 12px;
	color: #64748b;
	font-weight: 500;
}

/* Replies Section */
.replies-container {
	margin-left: 44px;
}

.reply-item {
	display: flex;
	gap: 10px;
	margin-bottom: 16px;
}

.reply-avatar {
	width: 24px;
	height: 24px;
	border-radius: 50%;
	background: #222;
}

.reply-body {
	flex: 1;
}

.reply-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 2px;
}

.reply-user-wrap {
	display: flex;
	align-items: center;
	gap: 4px;
}

.reply-user {
	font-size: 12px;
	font-weight: 600;
	color: #94a3b8;
}

.reply-to-text {
	font-size: 11px;
	color: #64748b;
}

.reply-time {
	font-size: 10px;
	color: #64748b;
}

.reply-text {
	font-size: 13px;
	color: #CBD5E1;
	line-height: 1.5;
	display: block;
	margin-bottom: 6px;
}

.reply-actions {
	display: flex;
	align-items: center;
	gap: 12px;
}

.reply-btn-sm {
	font-size: 11px;
	color: #64748b;
	font-weight: 500;
}

/* Expand Bar */
.expand-bar {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 4px 0;
	margin-top: -4px;
}

.expand-line {
	width: 24px;
	height: 1px;
	background: rgba(255, 255, 255, 0.1);
}

.expand-text {
	font-size: 12px;
	color: #64748b;
	font-weight: 600;
}

.expand-icon {
	color: #64748b;
}

.collapse-btn {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 8px 0;
	margin-top: -4px;
}

.rotate-180 {
	transform: rotate(180deg);
}

.action-btn {
	display: flex;
	align-items: center;
	gap: 4px;
}

.action-icon {
	font-size: 11px;
	color: #64748b;
}

.action-count {
	font-size: 11px;
	color: #64748b;
}

.empty-comments {
	padding: 40px 0;
	text-align: center;
	color: #64748b;
	font-size: 14px;
}

/* Floating Input */
.floating-input-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: rgba(18, 18, 18, 0.5);
	backdrop-filter: blur(20px);
	border-top: 1px solid rgba(255, 255, 255, 0.05);
	padding: 12px 16px;
	display: flex;
	align-items: center;
	gap: 12px;
	z-index: 200;
}

.input-wrap {
	flex: 1;
	background: rgba(255, 255, 255, 0.05);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 99px;
	padding: 8px 16px;
}

.comment-input {
	height: 24px;
	font-size: 14px;
	color: #F1F1F1;
	background: transparent;
}

.action-group {
	display: flex;
	align-items: center;
	gap: 16px;
	padding-right: 4px;
}

.icon-btn {
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-icon {
	color: #64748b;
	font-size: 18px;
	transition: all 0.2s ease;
}

.btn-icon.active {
	color: #f43f5e;
	transform: scale(1.1);
}
</style>
