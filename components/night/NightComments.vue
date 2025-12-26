<template>
	<view class="night-comments-wrapper">
		<view class="comment-bubbles">
			<view 
				v-for="(comment, index) in comments" 
				:key="index" 
				class="bubble" 
				:style="{ animationDelay: (index * 0.4) + 's' }"
			>
				<image :src="comment.avatar" class="bubble-img"></image>
				<text class="bubble-text">{{ comment.text }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightComments',
		data() {
			return {
				comments: [
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1', text: 'Alex: 昨晚的电音派对太顶了！' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2', text: 'Sam: 上海场什么时候再开一局？' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3', text: 'Luna: 终于拿到了限定周边，开心！' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4', text: 'Mike: 感觉这次的氛围比上次还要好。' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5', text: 'Sarah: 认识了很多志同道合的朋友。' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=6', text: 'David: 这种沉浸式体验真的很棒！' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=7', text: 'Emma: 活动现场的光影效果绝了。' },
					{ avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=8', text: 'Ryan: 积分兑换门票真的划算。' }
				]
			}
		}
	}
</script>

<style scoped>
	.night-comments-wrapper {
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
	}

	.bubble-text {
		font-size: 10px;
		color: #94a3b8;
		white-space: nowrap;
	}

	@keyframes float {
		0%, 100% { transform: translateY(0); }
		50% { transform: translateY(-4px); }
	}
</style>
