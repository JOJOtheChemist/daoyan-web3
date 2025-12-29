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
				id: 1,
				userName: 'Alex.Z',
				userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
				time: '2小时前',
				content: '昨晚的创投路演派对比想象中还要精彩！特别是关于AIGC在出海领域的应用，听到了很多独到的见解。现场气氛太火热了，完全停不下来 🔥',
				images: [
					'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
					'https://images.unsplash.com/photo-1540575861501-7c00110c62a2?auto=format&fit=crop&w=800&q=80',
					'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80'
				],
				tags: ['AIGC', '创客空间', '路演派对', '行业交流'],
				likes: 128,
				linkedEvent: {
					name: '中关村创投路演派对',
					thumb: 'https://images.unsplash.com/photo-1540575861501-7c00110c62a2?auto=format&fit=crop&w=300&q=80',
					date: '2025.12.27'
				}
			},
			comments: [
				{
					id: 101,
					name: 'Sarah',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
					time: '1小时前',
					text: '确实很棒,我也在现场,学到了很多!',
					likes: 24,
					isExpanded: false,
					replies: [
						{
							id: 201,
							name: 'Mike',
							avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
							time: '45分钟前',
							text: '握手!现场那个关于跨链技术的讨论真的干货满满。',
							likes: 3
						},
						{
							id: 202,
							name: 'Sarah',
							avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
							replyTo: 'Mike',
							replyToId: 201,
							time: '30分钟前',
							text: '是啊,尤其是那个关于安全性与速度权衡的Demo。',
							likes: 1
						}
					]
				},
				{
					id: 102,
					name: 'Luna',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
					time: '30分钟前',
					text: '最后那个Demo演示真的惊艳到我了。',
					likes: 12,
					isExpanded: false,
					replies: [
						{
							id: 301,
							name: 'Alex.Z',
							avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
							time: '15分钟前',
							text: '很高兴能得到你的认可!那部分我们确实磨了很久。',
							likes: 5
						}
					]
				},
				{
					id: 103,
					name: 'Kevin',
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kevin',
					time: '10分钟前',
					text: '这就是我要找的开发者社区的感觉,赞!',
					likes: 8,
					isExpanded: false,
					replies: []
				}
			]
		}
	},
	onLoad(options) {
		// In a real app, fetch data based on options.id
		if (options.id) {
			console.log('Loading detail for id:', options.id);
		}
	},
	methods: {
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
