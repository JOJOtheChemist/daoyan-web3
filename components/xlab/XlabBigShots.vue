<template>
	<view class="big-shots-section">
		<view class="section-header">
			<text class="section-title">大咖云集</text>
			<text class="section-action">申请成为嘉宾 ></text>
		</view>
		<scroll-view class="speaker-track" scroll-x="true" enable-flex="true">
			<view class="apply-card" @tap="onApply">
				<text style="font-size: 24px; margin-bottom: 8px;">🎤</text>
				<text style="font-size: 12px; font-weight: 700;">申请分享</text>
				<text style="font-size: 10px;">赚取共建积分</text>
			</view>

			<view class="speaker-card">
				<image src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80" mode="aspectFill" class="speaker-img"></image>
				<view class="speaker-info">
					<text class="speaker-name">Sarah</text>
					<text class="speaker-role">OpenAI 产品</text>
				</view>
			</view>
			<view class="speaker-card">
				<image src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80" mode="aspectFill" class="speaker-img"></image>
				<view class="speaker-info">
					<text class="speaker-name">David</text>
					<text class="speaker-role">独立开发者</text>
				</view>
			</view>
			<view class="speaker-card">
				<image src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80" mode="aspectFill" class="speaker-img"></image>
				<view class="speaker-info">
					<text class="speaker-name">Mike</text>
					<text class="speaker-role">投资人</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'XlabBigShots',
		methods: {
			onApply() {
				uni.showToast({
					title: '跳转表单...',
					icon: 'none'
				});
			}
		}
	}
</script>

<style scoped>
	.big-shots-section {
		margin-top: 12px;
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 24px 16px 12px;
	}

	.section-title {
		font-size: 18px;
		font-weight: 800;
	}

	.section-action {
		color: #6366f1;
		font-size: 12px;
		font-weight: 600;
	}

	.speaker-track {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		/* gap: 12px; not fully supported in scroll-view flex, use margins */
		padding-left: 16px; 
        padding-bottom: 20px;
        width: 100%;
        box-sizing: border-box;
        height: 165px;
	}
    
    /* Scrollbar hiding usually needs conditional or global CSS in UniApp, but we can try scoped ::-webkit-scrollbar or leave standard behavior */

	.apply-card {
		width: 100px; /* changed min-width to width for simpler flex handling in unix */
		height: 140px;
		border-radius: 50px;
		background: white;
		border: 2px dashed #cbd5e1;
		display: inline-flex; /* Use flex inside scroll view item */
		flex-direction: column;
		align-items: center;
		justify-content: center;
		color: #64748b;
		flex-shrink: 0;
        margin-right: 12px;
        vertical-align: top;
	}

	.speaker-card {
		width: 100px;
		height: 140px;
		border-radius: 50px;
		position: relative;
		overflow: hidden;
		flex-shrink: 0;
        margin-right: 12px;
        display: inline-block;
        vertical-align: top;
	}

	.speaker-img {
		width: 100%;
		height: 100%;
	}

	.speaker-info {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
		padding: 20px 10px 12px;
		color: white;
		text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
	}
    
    .speaker-name {
        font-weight: 700; 
        font-size: 12px;
    }
    
    .speaker-role {
        font-size: 9px; 
        opacity: 0.8;
    }
</style>
