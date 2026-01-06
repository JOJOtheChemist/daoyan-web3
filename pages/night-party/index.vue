<template>
	<view class="night-party-container">
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
			<view class="bg-orb bg-orb-3"></view>
		</view>
		
		<view class="main-content">
            <!-- 1. Hero / Header Area -->
			<NightGridHero :loading="loading" />
		
            <!-- 1.1 Now Selling (Overlap) -->
            <NightNowSellingSection :activities="homeData.activities" :loading="loading" />
            <NightComments />

            <view class="content-wrapper">
                <!-- 2. Past Guests (Scrolling) -->
                <NightPastGuests :guests="homeData.guests" :loading="loading" />
                <NightMentorsSection :mentors="homeData.mentors" :loading="loading" />

			    <NightEcosystem v-if="showDeferredSections" :partners="homeData.partners" :experts="homeData.mentors" :loading="loading" />
				<ProductSection v-if="showDeferredSections" :products="homeData.products" :loading="loading" />
				<NightCoursesSection v-if="showDeferredSections" :courses="homeData.courses" :loading="loading" />
				<NightCoreTeamSection v-if="showDeferredSections" :coreTeam="homeData.coreTeam" :beijingHost="jianQianProfile" :loading="loading" />
				<NightMembersSection v-if="showDeferredSections" />
				
				<!-- 共创合作胶囊 -->
				<NightCoCreationCapsule />
            </view>
		</view>
		
		<NightBottomBar :activeTab="0" />
	</view>
</template>

<script>
	import NightFloatPoints from '@/components/night/night-float-points.vue'
	import NightGridHero from '@/components/night/night-grid-hero.vue'
	import NightNowSellingSection from '@/components/night/night-now-selling-section.vue'
	import NightComments from '@/components/night/night-comments.vue'
	import NightPastGuests from '@/components/night/night-past-guests.vue'

	import NightEcosystem from '@/components/night/night-ecosystem.vue'
	import ProductSection from '@/components/product/product-section.vue'
	import NightCoursesSection from '@/components/night/night-courses-section.vue'
	import NightMentorsSection from '@/components/night/night-mentors-section.vue'
	import NightCoreTeamSection from '@/components/night/night-core-team-section.vue'
	import NightMembersSection from '@/components/night/night-members-section.vue'
	import NightCoCreationCapsule from '@/components/night/night-co-creation-capsule.vue'
	import NightBottomBar from '@/components/night/night-bottom-bar.vue'

	export default {
		components: {
			NightFloatPoints,
			NightGridHero,
            NightNowSellingSection,
            NightComments,
            NightPastGuests,

			NightEcosystem,
			ProductSection,
			NightCoursesSection,
			NightMentorsSection,
			NightCoreTeamSection,
			NightMembersSection,
			NightCoCreationCapsule,
			NightBottomBar
		},
		data() {
			return {
				loading: true,
				homeData: {
					activities: [],
					guests: [],
					mentors: [],
					coreTeam: [],
					products: [],
					courses: [],
					partners: []
				},
                showDeferredSections: false
			}
		},
		onLoad() {
			this.fetchHomeData()
            // 延迟加载非首屏组件
            setTimeout(() => {
                this.showDeferredSections = true
            }, 600)
		},
		onShow() {
			uni.hideTabBar()
		},
		onShareAppMessage() {
			// Find NightBottomBar or NightFloatPoints and guest its share config
			// However, NightBottomBar is not ref'd. We can use a generic title or try to find it.
			return {
				title: '中关村创坛 - 科技与创新的未来',
				path: '/pages/index/index?inviter_id=' + uni.getStorageSync('user_id')
			}
		},
		onShareTimeline() {
			return {
				title: '中关村创坛 - 科技与创新的未来',
				query: 'inviter_id=' + uni.getStorageSync('user_id')
			}
		},

		computed: {
			jianQianProfile() {
				const candidates = [
					...(this.homeData.mentors || []), 
					...(this.homeData.guests || []), 
					...(this.homeData.coreTeam || [])
				]
				// Find by name loose match
				return candidates.find(g => g.name && (g.name.includes('建骞') || g.name === 'Jian Qian'))
			}
		},
		methods: {
			async fetchHomeData() {
				this.loading = true
				try {
					const appMain = uniCloud.importObject('app-main')
					
					// 获取首页数据（活动、嘉宾、导师、核心团队）
					const homeRes = await appMain.getHomeData()
					if (homeRes.code === 0) {
						this.homeData.activities = homeRes.data.activities || []
						this.homeData.guests = homeRes.data.guests || []
						this.homeData.mentors = homeRes.data.mentors || []
						this.homeData.coreTeam = homeRes.data.coreTeam || []
						this.homeData.partners = homeRes.data.partners || []
					}
					
					// 获取产品列表
					const prodRes = await appMain.getProducts()
					if (prodRes.code === 0) {
						this.homeData.products = prodRes.data || []
						console.log('Loaded products:', this.homeData.products)
					}
					
					// 获取课程列表
					const courseRes = await appMain.getCourses()
					if (courseRes.code === 0) {
						this.homeData.courses = courseRes.data || []
					}
					
					console.log('首页数据加载成功:', this.homeData)
				} catch (err) {
					console.error('首页数据加载错误:', err)
				} finally {
					this.loading = false
				}
			}
		}
	}
</script>

<style>
	/* Page global styles */
	page {
		background-color: #050505;
		font-family: 'Outfit', -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
		color: #F1F1F1;
	}
	
	.night-party-container {
		min-height: 100vh;
		position: relative;
        padding-bottom: 100px;
	}

	.fixed-bg {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 0;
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
		top: 10%;
		right: -250rpx;
		animation: float 18s infinite ease-in-out;
	}

	.bg-orb-2 {
		background: #3A41C6;
		top: 50%;
		left: -300rpx;
		animation: float 25s infinite ease-in-out reverse;
	}

	.bg-orb-3 {
		background: #CCFF00;
		bottom: 5%;
		right: -200rpx;
		opacity: 0.12;
		animation: float 20s infinite ease-in-out;
	}

	@keyframes float {
		0%, 100% { transform: translate(0, 0); }
		50% { transform: translate(60rpx, -40rpx); }
	}
	
	.main-content {
		padding: 0; /* Full width for Hero */
		max-width: 100%; /* Ensure full width */
		margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 0; /* Handle gap in components or wrapper */
		position: relative;
		z-index: 5;
	}
    
    .content-wrapper {
        padding: 0 16px;
        display: flex;
        flex-direction: column;
        gap: 24px;
		position: relative;
		z-index: 5;
    }
    
    /* Global utility for hiding scrollbar */
    ::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
    }
</style>
