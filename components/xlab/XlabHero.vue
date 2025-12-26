<template>
	<view class="hero-section">
		<view class="section-header">
			<view>
				<view class="h-title">本周热门派对</view>
				<view class="h-subtitle">High Density Events</view>
			</view>
			<view style="font-size:12px; font-weight:bold; color:#6366f1;">全部 ></view>
		</view>

		<scroll-view class="card-swiper" scroll-x="true" enable-flex="true">
			<view class="hero-card">
				<view class="hero-img" style="background-image: url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80');">
					<view class="img-badge">🔥 仅剩 5 席</view>
				</view>
				<view class="hero-content">
					<view>
						<view class="event-name">AI 创作者·黑客松之夜</view>
						<view class="event-meta">
							<text>📅 12月24日</text>
							<text>📍 上海 MODu</text>
						</view>
					</view>
					<view class="hero-footer">
						<view style="font-size:10px; color:#10b981; font-weight:700;">🎁 签到送限定周边</view>
						<button class="btn-party">立即报名</button>
					</view>
				</view>
			</view>
			<view class="hero-card">
				<view class="hero-img" style="background-image: url('https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80');">
					<view class="img-badge" style="background:#6366f1;">💎 积分兑换</view>
				</view>
				<view class="hero-content">
					<view>
						<view class="event-name">Web3 & AI 闭门茶话会</view>
						<view class="event-meta">
							<text>📅 1月05日</text>
							<text>📍 线上直播</text>
						</view>
					</view>
					<view class="hero-footer">
						<view style="font-size:10px; color:#64748b;">共建团队优先</view>
						<button class="btn-party" style="background:#f43f5e;">积分兑票</button>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		name: 'XlabHero'
	}
</script>

<style scoped>
	.hero-section {
		padding: 16px 0 0 16px;
	}

	.section-header {
		padding-right: 16px;
		margin-bottom: 12px;
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
	}

	.h-title {
		font-size: 20px;
		font-weight: 800;
		line-height: 1;
	}

	.h-subtitle {
		font-size: 11px;
		color: #64748b;
		font-weight: 500;
	}

	.card-swiper {
		display: flex;
		flex-direction: row;
		white-space: nowrap;
		/* gap is not fully supported in scroll-view flex layout in some MP envs, using margin on child instead */
		height: 330px; /* Adjust height to fit card */
	}

	.hero-card {
		/* min-width: 85% in css, here we can use width + inline-block or flex shrink 0 */
		width: 75%;
		height: 320px;
		background: #ffffff;
		border-radius: 24px;
		position: relative;
		overflow: hidden;
		flex-shrink: 0; /* Important for flex scroll view */
		margin-right: 12px;
		display: inline-block; /* Fallback */
	}

	.hero-img {
		width: 100%;
		height: 65%;
		background-size: cover;
		background-position: center;
		position: relative;
	}

	.img-badge {
		position: absolute;
		top: 12px;
		left: 12px;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		color: #fff;
		padding: 4px 10px;
		border-radius: 8px;
		font-size: 10px;
		font-weight: bold;
	}

	.hero-content {
		padding: 16px;
		height: 35%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
        box-sizing: border-box; 
	}

	.event-name {
		font-size: 17px;
		font-weight: 800;
		margin: 0;
		line-height: 1.3;
        white-space: normal; /* Allow text wrap inside card */
	}

	.event-meta {
		font-size: 11px;
		color: #64748b;
		margin-top: 4px;
		display: flex;
		gap: 8px;
	}

	.hero-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 8px;
	}

	.btn-party {
		background: #1e293b;
		color: white;
		padding: 0 20px;
		height: 36px;
		line-height: 36px;
		border-radius: 50px;
		font-size: 13px;
		font-weight: 600;
		border: none;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        margin: 0; /* reset default button margin */
	}
    
    /* Remove default button styles */
    button::after { border: none; }
</style>
