<template>
	<view class="ecosystem-party-container">
		<view class="fixed-bg">
			<view class="bg-orb bg-orb-1"></view>
			<view class="bg-orb bg-orb-2"></view>
			<view class="bg-orb bg-orb-3"></view>
		</view>
		


		
            <!-- 1. Hero / Header Area -->
			<EcosystemGridHero :loading="loading" :coverImage="bannerImage" />
		
            <!-- 1.1 Now Selling (Overlap) -->
            <EcosystemNowSellingSection :activities="homeData.activities" :loading="loading" />
            <EcosystemComments />

            <view class="content-wrapper">
                <!-- 2. Past Guests (Scrolling) -->
                <EcosystemPastGuests :guests="homeData.guests" :loading="loading" />
                <EcosystemMentorsSection :mentors="homeData.mentors" :loading="loading" />

			    <EcosystemEcosystem v-if="showDeferredSections" :partners="homeData.partners" :experts="homeData.mentors" :loading="loading" />
				<ProductSection v-if="showDeferredSections" :products="homeData.products" :loading="loading" />
				<EcosystemCoursesSection v-if="showDeferredSections" :courses="homeData.courses" :loading="loading" />
				<EcosystemCoreTeamSection v-if="showDeferredSections" :coreTeam="homeData.coreTeam" :beijingHost="jianQianProfile" :loading="loading" />
				<EcosystemMembersSection v-if="showDeferredSections" />
				
				<!-- 共创合作胶囊 -->
				<EcosystemCoCreationCapsule />
            </view>
		
		<EcosystemBottomBar :activeTab="0" />
	</view>
</template>

<script>
	import EcosystemFloatPoints from '@/components/ecosystem/ecosystem-float-points.vue'
	import EcosystemGridHero from '@/components/ecosystem/ecosystem-grid-hero.vue'
	import EcosystemNowSellingSection from '@/components/ecosystem/ecosystem-now-selling-section.vue'
	import EcosystemComments from '@/components/ecosystem/ecosystem-comments.vue'
	import EcosystemPastGuests from '@/components/ecosystem/ecosystem-past-guests.vue'

	import EcosystemEcosystem from '@/components/ecosystem/ecosystem-ecosystem.vue'
	import ProductSection from '@/components/product/product-section.vue'
	import EcosystemCoursesSection from '@/components/ecosystem/ecosystem-courses-section.vue'
	import EcosystemMentorsSection from '@/components/ecosystem/ecosystem-mentors-section.vue'
	import EcosystemCoreTeamSection from '@/components/ecosystem/ecosystem-core-team-section.vue'
	import EcosystemMembersSection from '@/components/ecosystem/ecosystem-members-section.vue'
	import EcosystemCoCreationCapsule from '@/components/ecosystem/ecosystem-co-creation-capsule.vue'
	import EcosystemBottomBar from '@/components/ecosystem/ecosystem-bottom-bar.vue'
	import { GUESTS_API, STATIC_AVATARS_URL } from '@/constants/api.js'

	export default {
		components: {
			EcosystemFloatPoints,
			EcosystemGridHero,
            EcosystemNowSellingSection,
            EcosystemComments,
            EcosystemPastGuests,

			EcosystemEcosystem,
			ProductSection,
			EcosystemCoursesSection,
			EcosystemMentorsSection,
			EcosystemCoreTeamSection,
			EcosystemMembersSection,
			EcosystemCoCreationCapsule,
			EcosystemBottomBar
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
			// Find EcosystemBottomBar or EcosystemFloatPoints and guest its share config
			// However, EcosystemBottomBar is not ref'd. We can use a generic title or try to find it.
			return {
				title: '道衍数字科技 - 价值互联网产业应用服务平台',
				path: '/pages/index/index?inviter_id=' + uni.getStorageSync('user_id')
			}
		},
		onShareTimeline() {
			return {
				title: '道衍数字科技 - 价值互联网产业应用服务平台',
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
			},
			bannerImage() {
				// 0. FORCE USE CLOUD URL (User Request)
				return 'https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/首页图片/独角兽马年玩偶1.jpg'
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
						// Don't overwrite guests if they are already being loaded by FastAPI
						if (!this.homeData.guests || this.homeData.guests.length === 0) {
							this.homeData.guests = homeRes.data.guests || []
						}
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

					// FETCH GUESTS FROM FASTAPI
					uni.request({
						url: GUESTS_API,
						success: (res) => {
							console.log('FastAPI guests response:', res.statusCode, res.data ? res.data.length : 'no data')
							if (res.statusCode === 200 && res.data && Array.isArray(res.data) && res.data.length > 0) {
								// Update guest data and avatar URLs
								const fastapiGuests = res.data.map(g => ({
									...g,
									_id: g.id || g._id,
									avatar: g.avatar ? (g.avatar.startsWith('http') ? g.avatar : `${STATIC_AVATARS_URL}/${g.avatar}`) : g.avatar
								}))
								this.homeData.guests = fastapiGuests
								console.log('Successfully loaded guests from FastAPI:', fastapiGuests.length)
							} else {
								console.warn('FastAPI guests list is empty or returned error:', res.statusCode)
							}
						},
						fail: (err) => {
							console.error('Failed to request guests from FastAPI', err)
						}
					})
					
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
	
	.ecosystem-party-container {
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
		background: var(--brand-color);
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
		background: var(--brand-color);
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
