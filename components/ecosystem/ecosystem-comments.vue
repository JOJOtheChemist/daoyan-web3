<template>
	<view class="ecosystem-comments-wrapper">
		<view class="comment-bubbles">
			<template v-if="comments && comments.length > 0">
				<view 
					v-for="(comment, index) in comments" 
					:key="index" 
					class="bubble" 
					:style="{ animationDelay: (index * 0.4) + 's' }"
				>
					<image :src="comment.avatar" class="bubble-img" mode="aspectFill"></image>
					<text class="bubble-text">{{ comment.text }}</text>
				</view>
			</template>
			<view v-else class="bubble placeholder-bubble">
				<text class="bubble-text">🖋️ 暂无动态，快来分享你的参会感受</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'EcosystemComments',
		props: {
			comments: {
				type: Array,
				default: () => [
					{
						avatar: 'https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/guests-temp/activity_38/Abby.jpg',
						text: '现场氛围太棒了，这才是真正的极客聚会！'
					},
					{
						avatar: 'https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/guests-temp/activity_42/Yutong.jpg',
						text: '既然来了就要玩得开心，认识了很多新朋友'
					},
					{
						avatar: 'https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/guests-temp/activity_02/宋凯.jpg',
						text: '活动组织的很专业，有很多干货分享'
					},
					{
						avatar: 'https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/guests-temp/activity_08/Jerry.png',
						text: '期待下一次活动，一定要再来！'
					}
				]
			}
		}
	}
</script>

<style scoped>
	.ecosystem-comments-wrapper {
		padding: 0 16px; 
		margin-bottom: 14px; /* Reduced by another 2px to 14px as requested */
		margin-top: -18px; /* Moved up as requested in previous steps */
		overflow: hidden;
	}

	.comment-bubbles {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		-webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
		mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
		padding: 10px 0;
	}

	.bubble {
		background: rgba(255, 255, 255, 0.08);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.1);
		padding: 6px 12px;
		border-radius: 50px;
		display: flex;
		align-items: center;
		gap: 6px;
		animation: float 8s infinite ease-in-out;
		flex-shrink: 0;
	}
	
	.bubble-img {
		width: 16px; 
		height: 16px; 
		border-radius: 50%;
		object-fit: cover;
	}

	.bubble-text {
		font-size: 10px;
		color: #94a3b8;
		white-space: nowrap;
	}

.placeholder-bubble {
	opacity: 0.6;
	border-style: dashed;
}

	@keyframes float {
		0%, 100% { transform: translateY(0); }
		50% { transform: translateY(-4px); }
	}
</style>
