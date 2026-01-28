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
        :visualImage="productData.coverImage"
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
    
    <!-- 评价弹窗 -->
    <ProductReviewModal 
      ref="reviewModal"
      :visible="showReviewModal"
      @close="showReviewModal = false"
      @submit="handleReviewSubmit"
    />

    <!-- Share Selection Modal -->
    <view class="share-modal" v-if="shareSelectionVisible" @tap="closeShareSelection" @touchmove.stop.prevent>
      <view class="share-panel" @tap.stop>
        <view class="share-header">转发产品</view>
        <view class="share-options">
          <button class="share-option-btn" open-type="share">
            <view class="share-icon-box link-icon">
              <uni-icons type="paperclip" size="28" color="#3A41C6"></uni-icons>
            </view>
            <text class="share-text">转发链接</text>
          </button>
          <view class="share-option-btn" @tap="handleGeneratePoster">
            <view class="share-icon-box poster-icon">
              <uni-icons type="image" size="28" color="#F9C830"></uni-icons>
            </view>
            <text class="share-text">生成海报</text>
          </view>
        </view>
        <view class="share-cancel" @tap="closeShareSelection">取消</view>
      </view>
    </view>

    <!-- Poster Preview Modal -->
    <view class="poster-modal" v-if="posterVisible" @tap="closePoster" @touchmove.stop.prevent>
      <view class="poster-content" @tap.stop>
        <image class="poster-img" :src="posterPath" mode="aspectFit" @longpress="savePoster"></image>
        <view class="close-btn" @tap="closePoster">×</view>
        <button class="save-btn" @tap="savePoster">保存到相册</button>
      </view>
    </view>

    <!-- Canvas for Poster Generation (Hidden container) -->
    <view style="position: fixed; top: -9999px; left: 0; width: 0; height: 0; overflow: hidden;">
      <canvas canvas-id="posterCanvas" style="width: 600px; height: 2000px;"></canvas>
    </view>
  </view>
</template>

<script>
import ProductHero from '@/components/product-detail/ProductHero.vue';
import StatsRow from '@/components/profile/StatsRow.vue';
import ProductShowcase from '@/components/product-detail/ProductShowcase.vue';
import FounderCards from '@/components/product-detail/FounderCards.vue';
import ReviewCards from '@/components/product-detail/ReviewCards.vue';
import BottomBar from '@/components/product-detail/BottomBar.vue';
import ProductReviewModal from '@/components/product-detail/ProductReviewModal.vue';
import usePosterGenerator from '@/composables/usePosterGenerator.js';
import { generateProductShareConfig } from '@/composables/useShareTracking.js';

export default {
  components: {
    ProductHero,
    StatsRow,
    ProductShowcase,
    FounderCards,
    ReviewCards,
    BottomBar,
    ProductReviewModal
  },
  data() {
    const sys = uni.getSystemInfoSync();
    return {
      statusBarHeight: sys.statusBarHeight,
      loading: true,
      productId: '',
      showReviewModal: false,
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
        { value: '0', label: '浏览量', highlight: false },
        { value: '0', label: '平台评分', highlight: true }
      ],

      // 产品特征
      features: [],

      introduction: '',
      moreDescription: '',

      // 创始人信息
      founders: [],

      // 评价数据 (保持模拟或后续对接)
      rating: {
        score: 0,
        maxScore: 5.0,
        count: 0
      },

      reviews: [
        {
          username: '@AI_Explorer',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=U1',
          stars: 5,
          content: '非常棒的产品，极大地提升了我的工作效率！'
        }
      ],
      reviews: [],
      isFavorite: false,
      
      // Share State
      shareSelectionVisible: false,
      posterVisible: false,
      posterPath: '',
      referrerId: null
    }
  },

  onLoad(options) {
    console.log('Page onLoad options:', options);
    if (options.id) {
      this.productId = options.id;
      this.fetchProductDetail();
      this.loadReviews();
    } else {
      uni.showToast({ title: '参数错误: ID为空', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
    }

    if (options.from_user) {
        this.referrerId = options.from_user;
    }
  },

  onShareAppMessage() {
      const userInfo = uni.getStorageSync('userInfo');
      const nickname = userInfo ? (userInfo.nickname || userInfo.username) : '';
      const config = generateProductShareConfig(
          this.productId,
          this.productData.name,
          uni.getStorageSync('user_id'),
          this.productData.coverImage,
          nickname
      );
      this.shareSelectionVisible = false;
      return config.shareAppMessage;
  },

  onShareTimeline() {
      const userInfo = uni.getStorageSync('userInfo');
      const nickname = userInfo ? (userInfo.nickname || userInfo.username) : '';
      const config = generateProductShareConfig(
          this.productId,
          this.productData.name,
          uni.getStorageSync('user_id'),
          this.productData.coverImage,
          nickname
      );
      return config.shareTimeline;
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
            icon: data.logo_image || '🚀', // 优先使用 logo 图片，否则使用默认 emoji
            name: data.name,
            coverImage: data.cover_image,
            logo: data.logo_image, // 新增 logo 字段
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

          
            // 强制构建统计显示 (浏览量 + 评分)
          const viewCount = data.view_count || 0;
          let ratingValue = '0.0';
          let reviewCount = 0;
          
          if (data.review_stats) {
              if (data.review_stats.avg_score) ratingValue = Number(data.review_stats.avg_score).toFixed(1);
              if (data.review_stats.count) reviewCount = data.review_stats.count;
          } else if (data.rating) {
             // Fallback for seed data string like "4.9⭐"
             ratingValue = String(data.rating).replace('⭐', '');
          }

          this.userStats = [
            { value: String(viewCount), label: '浏览量', highlight: false },
            { value: ratingValue, label: '平台评分', highlight: true }
          ];
          
          // 更新评价板块的评分数据
          this.rating = {
              score: Number(ratingValue),
              maxScore: 5.0,
              count: reviewCount
          };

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

    async loadReviews() {
        try {
            const appMain = uniCloud.importObject('app-main')
            const res = await appMain.getProductReviews({ 
                product_id: this.productId,
                page: 1,
                page_size: 10
            })
            
            if (res.code === 0 && res.data.reviews) {
                this.reviews = res.data.reviews.map(review => ({
                    username: review.user_info ? (review.user_info.nickname || '匿名用户') : '匿名用户',
                    avatar: review.user_info?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + review._id,
                    stars: review.rating,
                    content: review.review_text,
                    images: review.images || [] // Map images
                }))
                this.rating.count = res.data.reviews.length; // 简单更新计数
            } else {
                this.reviews = []
            }
        } catch (error) {
            console.error('Load Reviews Error:', error)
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
      this.showReviewModal = true;
    },

    async handleReviewSubmit(data) {
        try {
            const appMain = uniCloud.importObject('app-main');
            const res = await appMain.submitProductReview({
                product_id: this.productId,
                rating: data.rating,
                review_text: data.text, // Map frontend 'text' to backend 'review_text'
                tags: data.tags,
                images: data.images
            });
            
            if (res.code === 0) {
                // 调用子组件的成功方法
                this.$refs.reviewModal.onSubmitSuccess();
                uni.showToast({ title: `评价成功 +${res.data.points_earned}积分`, icon: 'success' });
                // 刷新评价
                this.loadReviews();
            } else {
                this.$refs.reviewModal.onSubmitFail();
                uni.showToast({ title: res.message || '评价失败', icon: 'none' });
            }
        } catch (e) {
            this.$refs.reviewModal.onSubmitFail();
            uni.showToast({ title: '评价异常', icon: 'none' });
            console.error(e);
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
      this.shareSelectionVisible = true;
    },

    closeShareSelection() {
      this.shareSelectionVisible = false;
    },

    async handleGeneratePoster() {
      this.shareSelectionVisible = false;
      
      if (this.posterPath) {
          this.posterVisible = true;
          return;
      }

      let userId = uni.getStorageSync('user_id') || uni.getStorageSync('uni_id_token_payload')?.uid
      if (!userId) {
          // Try to get from userInfo cache if basic
          const info = uni.getStorageSync('userInfo');
          if (info) userId = info._id;
      }
      
      if (!userId) {
          uni.showModal({
              title: '提示',
              content: '生成海报需要先登录',
              confirmText: '去登录',
              success: (res) => {
                  if (res.confirm) {
                      uni.navigateTo({ url: '/pages/login-entry/index' });
                  }
              }
          });
          return;
      }

      const { generateProductPoster } = usePosterGenerator();
      // Pass 'this' as instance for canvas creation context
      const userInfo = uni.getStorageSync('userInfo') || { nickname: '好友' };
      
      // We need a product object with _id, name, coverImage/cover_image
      const productObj = {
          _id: this.productId,
          name: this.productData.name,
          cover_image: this.productData.coverImage
      };

      const res = await generateProductPoster(productObj, userId, this, userInfo);
      
      if (res.success && res.tempFilePath) {
          this.posterPath = res.tempFilePath;
          this.posterVisible = true;
      } else {
          uni.showToast({ title: res.message || '生成失败', icon: 'none' });
      }
    },

    closePoster() {
        this.posterVisible = false;
    },

    savePoster() {
        if (!this.posterPath) return;
        
        uni.saveImageToPhotosAlbum({
            filePath: this.posterPath,
            success: () => {
                uni.showToast({ title: '已保存到相册', icon: 'success' });
                this.posterVisible = false;
            },
            fail: (err) => {
                console.error('Save poster failed:', err);
                if (err.errMsg && (err.errMsg.includes('auth denote') || err.errMsg.includes('authorize:fail'))) {
                    uni.showModal({
                        title: '权限提示',
                        content: '需要保存图片到相册的权限，请去设置打开',
                        confirmText: '去设置',
                        success: (res) => {
                            if (res.confirm) uni.openSetting();
                        }
                    });
                } else {
                    uni.showToast({ title: '保存失败', icon: 'none' });
                }
            }
        });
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
  border-top: 5rpx solid #F9C830;
  border-left: 5rpx solid #F9C830;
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
  border-top-color: #F9C830;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 30rpx;
}

.loading-text {
  font-size: 26rpx;
  color: #F9C830;
  opacity: 0.8;
  letter-spacing: 2rpx;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Share Modal Styles */
.share-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  animation: fadeIn 0.3s ease;
}

.share-panel {
  background: #1A1A1A;
  border-top-left-radius: 40rpx;
  border-top-right-radius: 40rpx;
  padding: 40rpx 40rpx calc(40rpx + env(safe-area-inset-bottom));
  animation: slideUpPanel 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUpPanel {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

.share-header {
  text-align: center;
  font-size: 32rpx;
  font-weight: 700;
  color: #F1F1F1;
  margin-bottom: 40rpx;
}

.share-options {
  display: flex;
  justify-content: space-around;
  margin-bottom: 40rpx;
}

.share-option-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  line-height: inherit;
}

.share-option-btn::after {
  border: none;
}

.share-icon-box {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  transition: all 0.2s;
}

.share-icon-box:active {
  transform: scale(0.92);
  opacity: 0.8;
}

.link-icon {
  background: rgba(58, 65, 198, 0.2);
  color: #3A41C6;
}

.poster-icon {
  background: rgba(204, 255, 0, 0.2);
  color: #F9C830;
}

.share-text {
  font-size: 26rpx;
  color: #94a3b8;
}

.share-cancel {
  width: 100%;
  height: 96rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  color: #64748b;
  font-weight: 600;
}

.share-cancel:active {
  background: rgba(255, 255, 255, 0.1);
}

/* Poster Modal Styles (Copied & Adapted) */
.poster-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease;
}

.poster-content {
  position: relative;
  width: 600rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.poster-img {
  width: 600rpx;
  height: 1066rpx; /* Adjusted height estimate */
  border-radius: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.5);
  margin-bottom: 40rpx;
}

.close-btn {
  position: absolute;
  top: -80rpx;
  right: 0;
  width: 64rpx;
  height: 64rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32rpx;
  backdrop-filter: blur(10px);
}

.save-btn {
  width: 320rpx;
  height: 88rpx;
  background: #F9C830;
  color: #050505;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(204, 255, 0, 0.3);
}

.save-btn:active {
  transform: scale(0.96);
  opacity: 0.9;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
