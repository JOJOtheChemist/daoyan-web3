<template>
	<view class="page-container">
		<!-- 背景装饰 -->
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
		</view>

		<!-- 头部导航 -->
		<view class="custom-header">
			<view class="back-btn" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<view class="header-title">了解创坛</view>
		</view>

		<!-- Hero Section -->
		<view class="hero-section">
			<view class="hero-glow"></view>
			<view class="hero-content">
				<text class="hero-title">道衍Web3 · 智联未来</text>
				<text class="hero-subtitle">连接全球创新资源，共建 AI 产业新生态</text>
			</view>
		</view>

		<!-- Introduction Grid -->
		<view class="intro-grid">
			<view class="intro-card card-finance">
				<view class="card-header">
					<view class="card-tag">投融资</view>
					<text class="card-title">专业投融资对接</text>
				</view>
				<text class="card-desc">汇聚顶级风险投资机构与天使投资人，为优质 AI 项目提供精准的融资渠道与路演机会。</text>
			</view>

			<view class="intro-card card-resource">
				<view class="card-header">
					<view class="card-tag">换资源</view>
					<text class="card-title">全产业链资源共享</text>
				</view>
				<text class="card-desc">整合道衍核心区的算力、算法、应用场景等资源，打造从实验室到市场的闭环服务。</text>
			</view>

			<view class="intro-card card-service">
				<view class="card-header">
					<view class="card-tag">助成长</view>
					<text class="card-title">BP 智库与成长服务</text>
				</view>
				<text class="card-desc">提供专业的项目 BP 打磨建议、法律咨询、政策直通等服务，帮助每一个伟大的想法实现商业落地。</text>
			</view>
		</view>

		<!-- Vision Section -->
		<view class="vision-section">
			<view class="section-tag">我们的愿景</view>
			<text class="vision-title">让每一份创新热忱，都转化为改变世界的力量</text>
			<text class="vision-text">道衍Web3通过数字化的项目管理与专业的投后服务，助力创业者跨越鸿沟，构筑道衍连接世界的创新桥梁。</text>
		</view>

		<!-- Admin Section -->
		<view class="admin-section">
			<view class="admin-header">
				<text class="admin-title">管理工具</text>
				<text class="admin-tips">仅限授权用户访问</text>
			</view>
			<view class="function-grid">
				<view class="grid-item" @tap="navigateTo('audit-project')">
					<view class="tool-btn">项目</view>
					<text class="grid-label">审核项目</text>
				</view>
	
				<view class="grid-item" @tap="navigateTo('add-activity')">
					<view class="tool-btn">活动</view>
					<text class="grid-label">添加活动</text>
				</view>
				<view class="grid-item" @tap="navigateTo('audit-guest')">
					<view class="tool-btn">嘉宾</view>
					<text class="grid-label">审核嘉宾身份匹配</text>
				</view>
			</view>
			
			<view class="function-grid" style="margin-top: 24rpx;">
				<view class="grid-item" @tap="navigateTo('audit-withdraw')">
					<view class="tool-btn">提现</view>
					<text class="grid-label">审核提现</text>
				</view>
	
				<view class="grid-item" @tap="navigateTo('audit-student')">
					<view class="tool-btn">学生卡</view>
					<text class="grid-label">审核学生</text>
				</view>

				<view class="grid-item" @tap="navigateTo('audit-co-creation')">
					<view class="tool-btn">共建者</view>
					<text class="grid-label">审核共建</text>
				</view>
			</view>
		</view>
		
		<!-- Footer Spacer -->
		<view class="footer-spacer"></view>
	</view>
</template>

<script>
export default {
	methods: {
		goBack() {
			uni.navigateBack();
		},
		navigateTo(action) {
			// List of actions that require password verification
			const protectedActions = ['user-manager', 'activity-audit', 'project-audit', 'partner-audit', 'audit-withdraw', 'audit-guest'];
			// 直接跳转无需密码的页面 (临时调试)
			const directActions = ['audit-student', 'audit-co-creation'];

			if (protectedActions.includes(action)) {
				uni.showModal({
					title: '管理员验证',
					editable: true,
					placeholderText: '请输入管理员密码',
					success: (res) => {
						if (res.confirm) {
							if (res.content === 'uowai26top') {
								this.handleNavigation(action);
							} else {
								uni.showToast({
									title: '密码错误',
									icon: 'error'
								});
							}
						}
					}
				});
			} else if (directActions.includes(action)) {
				this.handleNavigation(action);
			} else {
				uni.showToast({ title: '功能开发中', icon: 'none' });
			}
		},
		handleNavigation(action) {
			if (action === 'audit-project') {
				uni.navigateTo({ url: '/pages/admin/project-audit' });
			} else if (action === 'audit-student') {
				uni.navigateTo({ url: '/pages/admin/student-audit' });
			} else if (action === 'audit-withdraw') {
				uni.navigateTo({ url: '/pages/admin/withdraw-audit' });
			} else if (action === 'audit-co-creation') {
				uni.navigateTo({ url: '/pages/admin/co-creation-audit' });
			} else if (action === 'audit-guest') {
				uni.navigateTo({ url: '/pages/admin/guest-audit' });
			}
		}
	}
}
</script>

<style scoped>
.page-container {
	min-height: 100vh;
	background-color: #0F0F0F; /* Slightly lightened from pure black */
	color: #FFF;
	position: relative;
}

.fixed-bg {
	position: fixed;
	top: 0; left: 0; right: 0; bottom: 0;
	z-index: 0;
	pointer-events: none;
}

.bg-orb {
	position: absolute;
	width: 800rpx; height: 800rpx;
	border-radius: 50%;
	filter: blur(180rpx);
	opacity: 0.12;
}

.bg-orb-1 { background: var(--brand-color); top: 5%; right: -300rpx; }
.bg-orb-2 { background: #3A41C6; bottom: 15%; left: -350rpx; }

/* Custom Header */
.custom-header {
	position: sticky;
	top: 0;
	left: 0;
	right: 0;
	height: 100rpx;
	background: rgba(15, 15, 15, 0.85);
	backdrop-filter: blur(30rpx);
	display: flex;
	align-items: center;
	padding: 0 32rpx;
	z-index: 100;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);
}

.back-btn {
	width: 64rpx;
	height: 64rpx;
	background: rgba(255, 255, 255, 0.05);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.back-icon {
	color: var(--brand-color);
	font-size: 36rpx;
}

.header-title {
	flex: 1;
	text-align: center;
	font-size: 30rpx;
	font-weight: 700;
	color: #FFF;
	margin-right: 64rpx;
}

/* Hero Section */
.hero-section {
	height: 520rpx;
	background: #000;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	overflow: hidden;
	padding: 0 40rpx;
}

.hero-glow {
	position: absolute;
	top: -40%;
	left: 0;
	right: 0;
	height: 180%;
	background: radial-gradient(circle at center, rgba(204, 255, 0, 0.25) 0%, rgba(204, 255, 0, 0.05) 40%, transparent 70%);
	pointer-events: none;
	z-index: 1;
}

.hero-content {
	z-index: 10;
	text-align: center;
	transform: translateY(-30rpx);
}

.hero-title {
	font-size: 56rpx;
	color: var(--brand-color);
	font-weight: 900;
	display: block;
	margin-bottom: 24rpx;
	text-shadow: 
		0 0 40rpx rgba(204, 255, 0, 0.6),
		0 0 80rpx rgba(204, 255, 0, 0.3),
		0 0 120rpx rgba(204, 255, 0, 0.1);
}

.hero-subtitle {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.8);
	letter-spacing: 6rpx;
	font-weight: 600;
	text-shadow: 0 2rpx 10rpx rgba(0,0,0,0.5);
}

/* Introduction Grid */
.intro-grid {
	padding: 40rpx;
	display: flex;
	flex-direction: column;
	gap: 30rpx;
	margin-top: -100rpx;
	position: relative;
	z-index: 20;
}

.intro-card {
	background: rgba(30, 30, 30, 0.6);
	border-radius: 36rpx;
	padding: 40rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	backdrop-filter: blur(40rpx);
	box-shadow: 0 30rpx 60rpx rgba(0, 0, 0, 0.3);
}

.card-header {
	display: flex;
	align-items: center;
	gap: 16rpx;
	margin-bottom: 20rpx;
}

.card-tag {
	font-size: 20rpx;
	font-weight: 800;
	padding: 4rpx 16rpx;
	border-radius: 8rpx;
	background: rgba(204, 255, 0, 0.15);
	color: var(--brand-color);
	border: 1rpx solid rgba(204, 255, 0, 0.2);
}

.card-title {
	font-size: 32rpx;
	font-weight: 800;
	color: #FFFFFF;
}

.card-desc {
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.5);
	line-height: 1.6;
}

/* Vision Section */
.vision-section {
	padding: 60rpx 60rpx;
	text-align: center;
}

.section-tag {
	display: inline-block;
	background: rgba(204, 255, 0, 0.1);
	color: var(--brand-color);
	font-size: 20rpx;
	font-weight: 700;
	padding: 8rpx 24rpx;
	border-radius: 999rpx;
	margin-bottom: 24rpx;
	border: 1rpx solid rgba(204, 255, 0, 0.2);
}

.vision-title {
	font-size: 34rpx;
	font-weight: 800;
	color: #FFF;
	display: block;
	margin-bottom: 30rpx;
}

.vision-text {
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.4);
	line-height: 1.8;
}

/* Admin Section */
.admin-section {
	padding: 50rpx 40rpx;
	background-color: rgba(255, 255, 255, 0.02);
	border-top: 1rpx solid rgba(255, 255, 255, 0.05);
}

.admin-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 32rpx;
}

.admin-title {
	font-size: 28rpx;
	font-weight: 700;
	color: rgba(255, 255, 255, 0.6);
}

.admin-tips {
	font-size: 20rpx;
	color: rgba(255, 255, 255, 0.2);
}

.function-grid {
	display: flex;
	justify-content: space-between;
	background: rgba(255, 255, 255, 0.03);
	border-radius: 36rpx;
	padding: 32rpx;
	gap: 24rpx;
}

.grid-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 16rpx;
	flex: 1;
}

.tool-btn {
	width: 140rpx;
	height: 60rpx;
	background: rgba(204, 255, 0, 0.1);
	border: 1rpx solid rgba(204, 255, 0, 0.3);
	border-radius: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	color: var(--brand-color);
	font-weight: 700;
}

.grid-label {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.8);
	font-weight: 600;
}

.footer-spacer {
	height: 120rpx;
}
</style>
