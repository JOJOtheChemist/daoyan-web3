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
import { ref } from 'vue';
import ProductHero from '@/components/product-detail/ProductHero.vue';
import StatsRow from '@/components/profile/StatsRow.vue';
import ProductShowcase from '@/components/product-detail/ProductShowcase.vue';
import FounderCards from '@/components/product-detail/FounderCards.vue';
import ReviewCards from '@/components/product-detail/ReviewCards.vue';
import BottomBar from '@/components/product-detail/BottomBar.vue';
import ProductReviewModal from '@/components/product-detail/ProductReviewModal.vue';
import ProductShareSheet from '@/components/product-detail/ProductShareSheet.vue';
import ProductVisualFrame from '@/components/product-detail/ProductVisualFrame.vue';
import { useProductDetail } from '@/composables/useProductDetail.js';

export default {
  components: {
    ProductHero, StatsRow, ProductShowcase, FounderCards, 
    ReviewCards, BottomBar, ProductReviewModal, ProductShareSheet, ProductVisualFrame
  },
  setup() {
    const { 
      loading, productId, isFavorite, productData, userStats, features, 
      introduction, moreDescription, founders, rating, reviews, 
      fetchProductDetail, loadReviews, handleLike, handleViewBP 
    } = useProductDetail();

    const showReviewModal = ref(false);
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight;

    return {
      loading, productId, isFavorite, productData, userStats, features, 
      introduction, moreDescription, founders, rating, reviews, 
      fetchProductDetail, loadReviews, handleLike, handleViewBP,
      showReviewModal, statusBarHeight
    };
  },
  onLoad(options) {
    if (options.id) {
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
