<template>
  <ProductVisualFrame 
    :cover-image="productData.coverImage" 
    :loading="loading"
    @back="goBack"
  >
    <scroll-view class="scroll-container" scroll-y="true" enhanced :show-scrollbar="false">
      <!-- Header Placeholder -->
      <view :style="{ height: statusBarHeight + 44 + 'px' }"></view>
      
      <ProductHero :productData="productData" @link-tap="handleLinkTap" />
      <StatsRow :stats="userStats" :cardMode="true" />
      <ProductShowcase 
        :features="features"
        :introduction="introduction"
        :moreDescription="moreDescription"
        :visualImage="productData.coverImage"
      />
      <FounderCards :founders="founders" @founder-tap="handleFounderTap" />
      <ReviewCards :rating="rating" :reviews="reviews" @write-review="handleWriteReview" />
      
      <view style="height: 200rpx;"></view>
    </scroll-view>

    <BottomBar 
      :liked="isFavorite"
      :bpFileUrl="productData.bpFileUrl"
      @like="handleLike"
      @share="$refs.shareSheet.open()"
      @view-bp="handleViewBP"
    />
    
    <ProductReviewModal ref="reviewModal" :visible="showReviewModal" @close="showReviewModal = false" @submit="onReviewSubmit" />
    <ProductShareSheet ref="shareSheet" :product-id="productId" :product-data="productData" />
  </ProductVisualFrame>
</template>

<script>

import ProductHero from '@/components/product-detail/ProductHero.vue';
import StatsRow from '@/components/profile/StatsRow.vue';
import ProductShowcase from '@/components/product-detail/ProductShowcase.vue';
import FounderCards from '@/components/product-detail/FounderCards.vue';
import ReviewCards from '@/components/product-detail/ReviewCards.vue';
import BottomBar from '@/components/product-detail/BottomBar.vue';
import ProductReviewModal from '@/components/product-detail/ProductReviewModal.vue';
import ProductShareSheet from '@/components/product-detail/ProductShareSheet.vue';
import ProductVisualFrame from '@/components/product-detail/ProductVisualFrame.vue';


export default {
  components: {
    ProductHero, StatsRow, ProductShowcase, FounderCards, 
    ReviewCards, BottomBar, ProductReviewModal, ProductShareSheet, ProductVisualFrame
  },
  data() {
    return {
      loading: true,
      productId: '',
      isFavorite: false,
      productData: {
        icon: '🚀',
        name: '',
        coverImage: '',
        logo: '',
        slogan: '',
        launchDate: '',
        tags: [],
        links: [],
        bpFileUrl: ''
      },
      userStats: [
        { value: '0', label: '浏览量', highlight: false },
        { value: '0', label: '平台评分', highlight: true }
      ],
      features: [],
      introduction: '',
      moreDescription: '',
      founders: [],
      rating: {
        score: 0,
        maxScore: 5.0,
        count: 0
      },
      reviews: [],
      showReviewModal: false,
      statusBarHeight: uni.getSystemInfoSync().statusBarHeight
    };
  },
  onLoad(options) {
    if (options.id) {
      this.productId = options.id;
      this.fetchProductDetail(options.id);
      this.loadReviews();
    } else {
      uni.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
    }
  },
  onShareAppMessage() {
    return this.$refs.shareSheet.getShareConfig().shareAppMessage;
  },
  onShareTimeline() {
    return this.$refs.shareSheet.getShareConfig().shareTimeline;
  },
  methods: {
    async fetchProductDetail(id) {
      if (!id) return;
      this.loading = true;
      try {
        const appMain = uniCloud.importObject('app-main');
        const res = await appMain.getProductDetail({ id: this.productId });

        if (res.code === 0) {
          const data = res.data;

          // Map basic info
          this.productData.icon = data.logo_image || '🚀';
          this.productData.name = data.name;
          this.productData.coverImage = data.cover_image;
          this.productData.logo = data.logo_image;
          this.productData.slogan = data.description;
          this.productData.launchDate = data.created_at ? 
            new Date(data.created_at).getFullYear() + '.' + (new Date(data.created_at).getMonth() + 1) : 
            '2024.01';
          this.productData.tags = data.tags || [];
          this.productData.links = data.links || [];
          this.productData.bpFileUrl = data.bp_file_url || '';

          this.introduction = data.introduction || data.description;
          this.moreDescription = data.more_description || '';
          this.features = data.features || [];

          // Stats
          const viewCount = data.view_count || 0;
          let ratingValue = '0.0';
          let reviewCount = 0;

          if (data.review_stats) {
            if (data.review_stats.avg_score) ratingValue = Number(data.review_stats.avg_score).toFixed(1);
            if (data.review_stats.count) reviewCount = data.review_stats.count;
          } else if (data.rating) {
            ratingValue = String(data.rating).replace('⭐', '');
          }

          this.userStats = [
            { value: String(viewCount), label: '浏览量', highlight: false },
            { value: ratingValue, label: '平台评分', highlight: true }
          ];

          this.rating.score = Number(ratingValue);
          this.rating.count = reviewCount;

          // Founders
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
          
          // Only fetch favorite status if user is logged in
          if (this.isLoggedIn) {
            this.fetchFavoriteStatus();
          }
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
    async loadReviews() {
      if (!this.productId) return;
      try {
        const appMain = uniCloud.importObject('app-main');
        const res = await appMain.getProductReviews({
          product_id: this.productId,
          page: 1,
          page_size: 10
        });

        if (res.code === 0 && res.data.reviews) {
          this.reviews = res.data.reviews.map(review => ({
            username: review.user_info ? (review.user_info.nickname || '匿名用户') : '匿名用户',
            avatar: review.user_info?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + review._id,
            stars: review.rating,
            content: review.review_text,
            images: review.images || []
          }));
          this.rating.count = res.data.reviews.length;
        } else {
          this.reviews = [];
        }
      } catch (error) {
        console.error('Load Reviews Error:', error);
      }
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
    async handleLike() {
      if (!this.isLoggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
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
        } else {
          uni.showToast({ title: res.message || '操作失败', icon: 'none' });
        }
      } catch (e) {
        console.error('Like Error:', e);
        uni.showToast({ title: '操作异常', icon: 'none' });
      }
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
                success: () => uni.hideLoading(),
                fail: () => {
                  uni.hideLoading();
                  uni.showToast({ title: '无法打开文档', icon: 'none' });
                }
              });
            }
          },
          fail: () => {
            uni.hideLoading();
            uni.showToast({ title: '下载失败', icon: 'none' });
          }
        });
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
    handleFounderTap(founder) {
      if (founder?.id) uni.navigateTo({ url: `/pages/user-profile/user-profile?id=${founder.id}` });
    },
    handleWriteReview() {
      this.showReviewModal = true;
    },
    async onReviewSubmit(data) {
      try {
        const appMain = uniCloud.importObject('app-main');
        const res = await appMain.submitProductReview({
          product_id: this.productId,
          rating: data.rating,
          review_text: data.text,
          tags: data.tags,
          images: data.images
        });
        if (res.code === 0) {
          this.$refs.reviewModal.onSubmitSuccess();
          uni.showToast({ title: '评价成功', icon: 'success' });
          this.loadReviews();
        } else {
          this.$refs.reviewModal.onSubmitFail();
          uni.showToast({ title: res.message || '评价失败', icon: 'none' });
        }
      } catch (e) {
        this.$refs.reviewModal.onSubmitFail();
        uni.showToast({ title: '评价异常', icon: 'none' });
      }
    },
    goBack() {
      uni.navigateBack();
    }
  }
}
</script>

<style scoped>
.scroll-container {
  width: 100%;
  height: 100vh;
  position: relative;
  z-index: 1;
}
</style>
