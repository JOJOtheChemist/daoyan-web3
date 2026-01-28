<template>
  <view>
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
import usePosterGenerator from '@/composables/usePosterGenerator.js';
import { generateProductShareConfig } from '@/composables/useShareTracking.js';

export default {
  name: 'ProductShareSheet',
  props: {
    productId: {
      type: String,
      required: true
    },
    productData: {
      type: Object,
      required: true,
      default: () => ({})
    }
  },
  data() {
    return {
      shareSelectionVisible: false,
      posterVisible: false,
      posterPath: ''
    };
  },
  methods: {
    open() {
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

      let userId = uni.getStorageSync('user_id') || uni.getStorageSync('uni_id_token_payload')?.uid;
      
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

      uni.showLoading({ title: '海报生成中...' });

      const res = await generateProductPoster(productObj, userId, this, userInfo);
      
      uni.hideLoading();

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
    getShareConfig() {
      const userInfo = uni.getStorageSync('userInfo');
      const nickname = userInfo ? (userInfo.nickname || userInfo.username) : '';
      return generateProductShareConfig(
          this.productId,
          this.productData.name,
          uni.getStorageSync('user_id'),
          this.productData.coverImage,
          nickname
      );
    }
  }
}
</script>

<style scoped>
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

/* Poster Modal Styles */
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
