<template>
  <view class="page">
    <scroll-view class="scroll-container" scroll-y="true" enhanced :show-scrollbar="false">
      <!-- 头部 Hero 区域 -->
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
      @like="handleLike"
      @share="handleShare"
      @cta-click="handleCTAClick"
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
    return {
      // 产品基本信息
      productData: {
        icon: '🎨',
        name: 'DreamCanvas',
        slogan: '为设计师打造的 AI 灵感生成工作台，让创意落地更简单。',
        launchDate: '2023.10',
        tags: ['AIGC', '生产力工具', 'SaaS', '设计师社区'],
        links: [
          { icon: '🔗', label: 'dreamcanvas.ai', url: '' },
          { icon: '💬', label: '公众号', url: '' },
          { icon: '𝕏', label: 'Twitter', url: '' },
          { icon: '℗', label: 'ProductHunt', url: '' }
        ]
      },

      // 产品统计
      userStats: [
        { value: '12.5K', label: '活跃用户', highlight: false },
        { value: '4.9', label: '平台评分', highlight: true },
        { value: '38min', label: '日均使用时长', highlight: false },
        { value: '18%', label: '付费转化率', highlight: false }
      ],

      // 产品特征
      features: [
        { title: '矢量直出', icon: '✏️', description: 'SVG 格式，节点可调，告别位图锯齿。', style: 'fb-purple', badge: 'HOT' },
        { title: '风格统一', icon: '🎨', description: '上传品牌规范，一键统一全套素材色调。', style: 'fb-green' },
        { title: 'Figma 互通', icon: '🔌', description: '插件直连，素材拖拽即用，无缝协作。', style: 'fb-green' },
        { title: '4K 超清', icon: '💎', description: '支持海报级分辨率导出，细节纤毫毕现。', style: 'fb-purple', badge: 'NEW' }
      ],

      introduction: 'DreamCanvas 是一款专为专业设计师打造的 AI 辅助工具。不同于普通的文生图工具,我们专注于可编辑的矢量图形生成与 UI 资产管理,帮助设计团队将创意从概念草图无缝转化为生产级的设计稿。',
      
      moreDescription: '通过独有的 Vector-GAN 模型，直接生成可编辑的 SVG 节点，让设计稿无缝衔接开发。支持多人实时共享资产，Figma 插件直连，海报级分辨率导出，细节纤毫毕现。',

      // 创始人信息
      founders: [
        {
          name: 'Alex Chen',
          position: 'Founder & CEO',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
          introduction: '前 Adobe 产品经理，10年设计工具经验。',
          followed: false,
          requested: false
        },
        {
          name: 'Sarah Wu',
          position: 'Co-Founder & CTO',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
          introduction: '清华姚班，前 Google Brain 研究员。',
          followed: false,
          requested: false
        }
      ],

      // 评价数据
      rating: {
        score: 4.9,
        maxScore: 5.0,
        count: 1208
      },

      reviews: [
        {
          username: '@UI_Designer_V',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=U1',
          stars: 5,
          content: '生成的矢量图质量非常高，直接省去了我 50% 的画图标时间，神器！'
        },
        {
          username: '@Product_X',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=U2',
          stars: 4,
          content: '风格迁移功能很惊艳，但是目前的额度有点少，希望增加企业版。'
        }
      ]
    }
  },

  methods: {
    handleLinkTap(link) {
      console.log('Link tapped:', link);
      uni.showToast({ title: '链接功能开发中', icon: 'none' });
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

    handleWriteReview() {
      console.log('Write review');
    },

    handleLike(liked) {
      console.log('Liked:', liked);
    },

    handleShare() {
      console.log('Share');
    },

    handleCTAClick() {
      console.log('CTA clicked');
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F3F4F8;
  position: relative;
}

.scroll-container {
  height: 100vh;
}
</style>
