<template>
	<view class="page">
		<!-- Background Accents -->
		<view class="bg-accents">
			<view class="accent-dot dot-0"></view>
			<view class="accent-dot dot-1"></view>
			<view class="accent-dot dot-2"></view>
			<view class="accent-dot dot-3"></view>
		</view>
		<view class="custom-header" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="header-inner">
				<view class="back-btn-pill" @click="goBack">
					<view class="back-arrow"></view>
				</view>
			</view>
		</view>

		<scroll-view class="container" scroll-y="true" enhanced :show-scrollbar="false">
			<view :style="{ height: statusBarHeight + 44 + 'px' }"></view>
			<course-hero 
				:title="course.title"
				:subtitle="course.subtitle"
				:category="course.category"
				:coverImage="course.cover"
				@play="onPlayPreview"
			/>

			<instructor-card :instructor="course.instructor" @follow="onFollow" />

			<squad-card @join="onJoinSquad" />

			<value-grid :items="course.values" />

			<outline-list :summary="course.outlineSummary" :chapters="course.chapters" />

			<file-list :files="course.files" />

			<view style="height: 100rpx;"></view>
		</scroll-view>
		<bottom-dock :price="course.price" :originalPrice="course.originalPrice" @buy="onBuy" />
	</view>
</template>

<script>
import CourseHero from '@/components/course-detail/CourseHero.vue'
import InstructorCard from '@/components/course-detail/InstructorCard.vue'
import SquadCard from '@/components/course-detail/SquadCard.vue'
import ValueGrid from '@/components/course-detail/ValueGrid.vue'
import OutlineList from '@/components/course-detail/OutlineList.vue'
import FileList from '@/components/course-detail/FileList.vue'
import BottomDock from '@/components/course-detail/BottomDock.vue'

export default {
	components: { CourseHero, InstructorCard, SquadCard, ValueGrid, OutlineList, FileList, BottomDock },
	data() {
		const sys = uni.getSystemInfoSync();
		return {
			statusBarHeight: sys.statusBarHeight,
			course: {
				title: '未来品牌视觉增长实战课：从0到1打造超级符号',
				subtitle: '',
				category: '商业实战 / 进阶课程',
				cover: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
				instructor: {
					avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
					name: 'David Li',
					role: '前阿里品牌设计专家 / 10年实战',
					rating: '4.9',
					students: '8k+'
				},
				values: [
					'掌握整套 VI 设计<br>底层逻辑',
					'学习用设计提升<br>产品转化率',
					'50+ 套大厂内部<br>设计规范模板',
					'加入高阶社群<br>对接商业单'
				],
				outlineSummary: '共4章 · 24节 · 8小时',
				chapters: [
					{ title: '认知篇：为什么你的品牌没有记忆点？', duration: '15:30', tag: '理论基础', locked: false },
					{ title: '实操篇：超级符号的提炼与设计', duration: '45:10', tag: '核心技能', locked: true },
					{ title: '落地篇：物料延展与印刷规范', duration: '32:00', tag: '避坑指南', locked: true },
					{ title: '复盘篇：3个真实品牌全案拆解', duration: '60:00', tag: '案例分析', locked: true }
				],
				files: [
					{ type: 'PDF', typeClass: 'icon-pdf', name: '品牌视觉 SOP 手册', meta: '12.5 MB · 独家干货', locked: true },
					{ type: 'Ai', typeClass: 'icon-ai', name: '源文件素材包 (100+)', meta: '108 MB · 可商用素材', locked: true }
				],
				price: 399,
				originalPrice: 1299
			}
		}
	},
	methods: {
		onPlayPreview() {
			uni.showToast({ title: '播放试看视频', icon: 'none' })
		},
		onFollow(followed) {
			if (!this.isLoggedIn) {
				uni.showToast({ title: '请先登录', icon: 'none' });
				return;
			}
			uni.showToast({ title: followed ? '已关注讲师' : '已取消关注', icon: 'none' })
		},
		onJoinSquad() {
			if (!this.isLoggedIn) {
				uni.showToast({ title: '请先登录', icon: 'none' });
				return;
			}
			uni.showToast({ title: '已加入学习小队', icon: 'success' })
		},
		onBuy() {
			if (!this.isLoggedIn) {
				uni.showToast({ title: '请先登录', icon: 'none' });
				return;
			}
			uni.showModal({ title: '报名', content: '确认报名该课程？', success: (res)=>{ if(res.confirm){ uni.showToast({ title: '报名成功' }) } } })
		},
		goBack() {
			uni.navigateBack();
		}
	}
}
</script>

<style scoped>
.page {
	min-height: 100vh;
	background: #050505;
	position: relative;
	overflow: hidden;
}

.bg-accents {
	position: fixed; /* Fixed so it's visible behind header */
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	pointer-events: none;
	z-index: 0;
}

.accent-dot {
	position: absolute;
	border-radius: 50%;
	filter: blur(80px);
	opacity: 0.3;
}

.dot-0 {
	width: 600rpx;
	height: 600rpx;
	background: #6C5DD3; /* Purple Glow */
	top: -100rpx;
	left: -200rpx;
	opacity: 0.25;
}

.dot-1 {
	width: 500rpx;
	height: 500rpx;
	background: #F9C830; /* Neon Lime */
	top: -50rpx;
	right: -100rpx;
	opacity: 0.2;
}

.dot-2 {
	width: 600rpx;
	height: 600rpx;
	background: #FF2E93; /* Hot Pink */
	top: 35%;
	left: -250rpx;
	opacity: 0.25;
}

.dot-3 {
	width: 450rpx;
	height: 450rpx;
	background: #00F0FF; /* Cyan */
	bottom: 5%;
	right: -100rpx;
	opacity: 0.2;
}

/* Custom Header */
.custom-header {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 1000;
	background: transparent; /* No background for seamless look */
}

.header-inner {
	height: 44px;
	display: flex;
	align-items: center;
	padding: 0 40rpx;
}

.back-btn-pill {
	width: 80rpx;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: -20rpx;
	
	/* Glassmorphism Button Style matching EventHero */
	background: rgba(255, 255, 255, 0.05);
	backdrop-filter: blur(20px);
	border-radius: 50%;
	border: 1px solid rgba(255, 255, 255, 0.1);
	transition: all 0.2s ease;
}

.back-btn-pill:active {
	background: rgba(204, 255, 0, 0.2);
	transform: scale(0.9);
}

.back-arrow {
	width: 20rpx;
	height: 20rpx;
	border-top: 5rpx solid #F9C830;
	border-left: 5rpx solid #F9C830;
	transform: rotate(-45deg);
}

.container { 
	width: 100%;
	max-width: 750rpx; 
	margin: 0 auto; 
	padding: 40rpx; 
	position: relative; 
	padding-bottom: 280rpx; 
	z-index: 1;
	height: 100vh;
}
</style>
