<template>
  <view class="page">
    <!-- Custom Page Background (Product Cover) -->
    <view class="page-backdrop" v-if="productData.coverImage">
      <image :src="productData.coverImage" mode="aspectFill" class="backdrop-image" />
      <view class="backdrop-overlay"></view>
    </view>

    <!-- Background Accents (Behind backdrop if transparent, or blended) -->
    <!-- Lowered opacity slightly to mix well with backdrop -->
    <view class="bg-accents" :style="{ opacity: productData.coverImage ? 0.6 : 1 }">
      <view class="accent-dot dot-0"></view>
      <view class="accent-dot dot-1"></view>
      <view class="accent-dot dot-2"></view>
      <view class="accent-dot dot-3"></view>
    </view>

    <!-- Custom Header with Back Button -->
    <view class="custom-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="header-inner">
        <view class="back-btn-pill" @click="goBack">
          <view class="back-arrow"></view>
        </view>
      </view>
    </view>

    <view class="loading-overlay" v-if="loading">
      <view class="loader"></view>
      <text class="loading-text">探索装备详情...</text>
    </view>

    <scroll-view class="scroll-container" scroll-y="true" enhanced :show-scrollbar="false" v-if="!loading">
      <!-- 头部 Hero 区域 -->
      <view :style="{ height: statusBarHeight + 44 + 'px' }"></view>
      <ProductHero 
        :productData="productData" 
        @link-tap="handleLinkTap"
      />

      <!-- 产品统计 -->
      <StatsRow :stats="userStats" :cardMode="true" />

      <!-- 产品介绍 -->
      <ProductShowcase 
        :features="features"
        :introduction="introduction"
        :moreDescription="moreDescription"
      />

      <!-- 创始人团队 -->
      <FounderCards 
        :founders="founders"
        @follow="handleFollow"
        @request-contact="handleRequestContact"
        @founder-tap="handleFounderTap"
      />

      <!-- 用户评价 -->
      <ReviewCards 
        :rating="rating"
        :reviews="reviews"
        @write-review="handleWriteReview"
      />

      <!-- 底部占位 -->
      <view style="height: 200rpx;"></view>
    </scroll-view>

    <!-- 底部悬浮栏 -->
    <BottomBar 
      :liked="isFavorite"
      :bpFileUrl="productData.bpFileUrl"
      @like="handleLike"
      @share="handleShare"
      @cta-click="handleCTAClick"
      @view-bp="handleViewBP"
    />
  </view>
</template>

<script>
import ProductHero from '@/components/product-detail/ProductHero.vue';
import StatsRow from '@/components/profile/StatsRow.vue';
import ProductShowcase from '@/components/product-detail/ProductShowcase.vue';
import FounderCards from '@/components/product-detail/FounderCards.vue';
import ReviewCards from '@/components/product-detail/ReviewCards.vue';
import BottomBar from '@/components/product-detail/BottomBar.vue';

export default {
  components: {
    ProductHero,
    StatsRow,
    ProductShowcase,
    FounderCards,
    ReviewCards,
    BottomBar
  },
  data() {
    const sys = uni.getSystemInfoSync();
    return {
      statusBarHeight: sys.statusBarHeight,
      loading: true,
      productId: '',
      // 产品基本信息
      productData: {
        icon: '🎨',
        name: '',
        coverImage: '',
        slogan: '',
        launchDate: '',
        tags: [],
        links: [],
        bpFileUrl: ''
      },

      // 产品统计
      userStats: [
        { value: '0', label: '活跃用户', highlight: false },
        { value: '0', label: '平台评分', highlight: true },
        { value: '0', label: '使用时长', highlight: false }
      ],

      // 产品特征
      features: [],

      introduction: '',
      moreDescription: '',

      // 创始人信息
      founders: [],

      // 评价数据 (保持模拟或后续对接)
      rating: {
        score: 4.9,
        maxScore: 5.0,
        count: 128
      },

      reviews: [
        {
          username: '@AI_Explorer',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=U1',
          stars: 5,
          content: '非常棒的产品，极大地提升了我的工作效率！'
        }
      ],
      isFavorite: false
    }
  },

  onLoad(options) {
    if (options.id) {
      this.productId = options.id;
      this.fetchProductDetail();
    } else {
      uni.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
    }
  },

  methods: {
    async fetchProductDetail() {
      this.loading = true;
      try {
        const appMain = uniCloud.importObject('app-main');
        const res = await appMain.getProductDetail({ id: this.productId });
        
        if (res.code === 0) {
          const data = res.data;
          
          // 映射基础信息
          this.productData = {
            icon: '🚀',
            name: data.name,
            coverImage: data.cover_image,
            slogan: data.description,
            launchDate: data.created_at ? new Date(data.created_at).getFullYear() + '.' + (new Date(data.created_at).getMonth() + 1) : '2024.01',
            tags: data.tags || [],
            links: data.links || [],
            bpFileUrl: data.bp_file_url || ''
          };

          // 映射详情和统计
          this.introduction = data.introduction || data.description;
          this.moreDescription = data.more_description || '';
          this.features = data.features || [];
          this.userStats = data.stats || this.userStats;

          // 映射创始人
          if (data.founder_details) {
            this.founders = data.founder_details.map(f => ({
              id: f._id,
              name: f.name,
              position: f.title,
              avatar: f.avatar,
              introduction: f.bio,
                followed: false,
                requested: false
              }));
            }

            // 获取收藏状态
            this.fetchFavoriteStatus();
        } else {
          uni.showToast({ title: res.message, icon: 'none' });
        }
      } catch (e) {
        console.error('Fetch Product Error:', e);
        uni.showToast({ title: '加载失败', icon: 'none' });
      } finally {
        this.loading = false;
      }
    },

    handleLinkTap(link) {
      if (link.url && link.url !== '#') {
        uni.setClipboardData({
          data: link.url,
          success: () => uni.showToast({ title: '链接已复制', icon: 'success' })
        });
      } else {
        uni.showToast({ title: '暂无链接', icon: 'none' });
      }
    },

    handleFollow(index) {
      this.founders[index].followed = !this.founders[index].followed;
      const action = this.founders[index].followed ? '已关注' : '已取消关注';
      uni.showToast({ title: action, icon: 'none', duration: 1000 });
    },

    handleRequestContact(index) {
      if (this.founders[index].requested) return;
      this.founders[index].requested = true;
      uni.showToast({ title: '联系请求已发送', icon: 'success' });
    },

    handleFounderTap(founder) {
      if (founder && founder.id) {
        uni.navigateTo({
          url: `/pages/user-profile/user-profile?id=${founder.id}`
        });
      }
    },

    handleWriteReview() {
      console.log('Write review');
    },

    async fetchFavoriteStatus() {
      try {
        const userCenter = uniCloud.importObject('user-center');
        const res = await userCenter.checkFavoriteStatus({ id: this.productId, type: 'product' });
        if (res.code === 0) {
          this.isFavorite = res.data.liked;
        }
      } catch (e) {
        console.error('Check Favorite Status Error:', e);
      }
    },

    async handleLike(liked) {
      try {
        const userCenter = uniCloud.importObject('user-center');
        const res = await userCenter.toggleFavorite({ id: this.productId, type: 'product' });
        
        if (res.code === 0) {
          this.isFavorite = res.data.liked;
          uni.showToast({ 
            title: this.isFavorite ? '已收藏' : '已取消收藏', 
            icon: 'none',
            duration: 1000
          });
        } else if (res.code === 401) {
          uni.showToast({ title: '请先登录', icon: 'none' });
          // 可选：跳转登录页
        } else {
          uni.showToast({ title: res.message || '操作失败', icon: 'none' });
        }
      } catch (e) {
        console.error('Like Error:', e);
        uni.showToast({ title: '操作异常', icon: 'none' });
      }
    },

    handleShare() {
      console.log('Share');
    },

    handleCTAClick() {
      console.log('CTA clicked');
    },
    handleViewBP() {
      if (this.productData.bpFileUrl) {
        uni.showLoading({ title: '打开文档中...' });
        uni.downloadFile({
          url: this.productData.bpFileUrl,
          success: (res) => {
            if (res.statusCode === 200) {
              uni.openDocument({
                filePath: res.tempFilePath,
                success: () => {
                  uni.hideLoading();
                },
                fail: (err) => {
                  uni.hideLoading();
                  uni.showToast({ title: '无法打开文档', icon: 'none' });
                }
              });
            }
          },
          fail: (err) => {
            uni.hideLoading();
            uni.showToast({ title: '下载失败', icon: 'none' });
          }
        });
      }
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
  background: #CCFF00; /* Neon Lime */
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

/* Page Backdrop */
.page-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1; /* Behind everything */
}

.backdrop-image {
  width: 100%;
  height: 100%;
  opacity: 0.6; /* Dim the image */
}

.backdrop-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(5,5,5,0.2) 0%, rgba(5,5,5,0.8) 50%, #050505 100%);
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
  border-top: 5rpx solid #CCFF00;
  border-left: 5rpx solid #CCFF00;
  transform: rotate(-45deg);
}

.scroll-container {
  width: 100%;
  height: 100vh;
  position: relative;
  z-index: 1;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.loader {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid rgba(204, 255, 0, 0.1);
  border-top-color: #CCFF00;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 30rpx;
}

.loading-text {
  font-size: 26rpx;
  color: #CCFF00;
  opacity: 0.8;
  letter-spacing: 2rpx;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
