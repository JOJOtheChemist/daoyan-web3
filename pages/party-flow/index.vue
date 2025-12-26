<template>
  <view class="party-container">
    <!-- Header -->
    <view class="header">
      <view class="logo-area">
        <text class="logo-text">Party Flow</text>
      </view>
      <view class="user-avatar">
        <!-- Placeholder for avatar -->
        <image src="/static/logo.png" mode="aspectFill" class="avatar-img"></image>
      </view>
    </view>

    <!-- Hero Section -->
    <view class="section hero-section">
      <swiper class="hero-swiper" :indicator-dots="true" :autoplay="true" :interval="3000" :duration="500">
        <swiper-item v-for="(item, index) in banners" :key="index">
          <view class="swiper-item">
            <image :src="item.image" mode="aspectFill" class="slide-image"></image>
            <view class="slide-content">
              <text class="slide-title">{{ item.title }}</text>
              <text class="slide-desc">{{ item.description }}</text>
            </view>
          </view>
        </swiper-item>
      </swiper>
    </view>

    <!-- Grid Menu (Training/Product/Membership) -->
    <view class="section grid-menu-section">
      <view class="grid-row">
        <view class="grid-card training-card">
          <text class="card-title">实战训练营</text>
          <text class="card-desc">开启您的 AI 之旅</text>
          <image src="/static/party-images/文字少3.png" mode="widthFix" class="card-icon"></image>
        </view>
        <view class="grid-col">
          <view class="grid-card sm-card product-card">
            <text class="card-title">产品中心</text>
            <text class="card-sub">精选工具</text>
          </view>
          <view class="grid-card sm-card member-card">
            <text class="card-title">会员权益</text>
            <text class="card-sub">立即加入</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Partner Marquee -->
    <view class="section marquee-section">
      <scroll-view scroll-x="true" class="marquee-scroll" :show-scrollbar="false">
        <view class="marquee-content">
          <view v-for="(partner, index) in partners" :key="index" class="partner-item">
            <text class="partner-name">{{ partner }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- Events Section -->
    <view class="section events-section">
      <view class="section-header">
        <text class="section-title">近期热门活动</text>
        <view class="hot-tag">HOT 🔥</view>
      </view>
      
      <view class="events-list">
        <view v-for="(event, index) in events" :key="index" class="event-card">
          <!-- Image Section -->
          <view class="card-image-wrapper">
             <image :src="event.image" mode="aspectFill" class="event-image"></image>
             <view class="price-badge">
                <text v-if="event.isFree" class="badge-free">免费</text>
                <text v-else class="badge-price">¥{{ event.price }}</text>
             </view>
          </view>
          
          <!-- Content Body -->
          <view class="card-body">
             <text class="event-title">{{ event.title }}</text>
             <text class="event-desc">{{ event.description }}</text>
          </view>
          
          <!-- Dashed Line -->
          <view class="card-divider">
              <view class="divider-line"></view>
          </view>

          <!-- Footer Section -->
          <view class="card-footer">
             <view class="footer-left">
                <text class="event-date">{{ event.date }}</text>
                <text v-if="event.commission" class="commission-tag">返佣 ¥{{ event.commission }}</text>
                <text v-if="event.points" class="points-tag">积分 +{{ event.points }}</text>
             </view>
             <button class="action-btn">{{ event.isFree ? '报名' : '购票' }}</button>
          </view>
        </view>
      </view>
    </view>

    <!-- Experts Section -->
    <view class="section experts-section">
      <view class="section-header">
         <text class="section-title">特聘专家</text>
         <text class="more-link">查看全部</text>
      </view>
      
      <scroll-view scroll-x="true" class="experts-scroll" :show-scrollbar="false">
        <view class="experts-list">
          <view v-for="(expert, index) in experts" :key="index" class="expert-card">
            <view class="expert-avatar-wrapper">
               <image :src="expert.avatar" mode="aspectFill" class="expert-avatar"></image>
            </view>
            <text class="expert-name">{{ expert.name }}</text>
            <text class="expert-title">{{ expert.title }}</text>
            <view class="expert-tags">
               <text v-for="(tag, tIdx) in expert.tags" :key="tIdx" class="expert-tag">{{ tag.label }}</text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
    
    <!-- Footer CTA -->
    <view class="footer-cta">
        <button class="join-btn">成为共建者</button>
    </view>

  </view>
</template>

<script>
export default {
  data() {
    return {
      banners: [
        { 
            image: '/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png', 
            title: 'Future Party', 
            description: '探索未知的边界' 
        },
        { 
            image: '/static/party-images/jimeng-2025-12-19-1865-为独角兽添加圣诞服饰：红色条纹围巾、圣诞帽，背景改为温馨的圣诞场景，有圣诞树、彩....png', // Using same image as placeholder or duplicate
            title: 'AI 创意工坊', 
            description: '释放你的创造力' 
        }
      ],
      partners: [
        'Tencent 腾讯', 'ByteDance', 'Aliyun', 'OpenAI', 'Midjourney', 'Google'
      ],
      events: [
        {
          image: "/static/party-images/文字少1.png",
          price: 199,
          isFree: false,
          date: "本周六 · 20:00",
          title: "地下电子乐即兴派对 Vol.9",
          description: "来自柏林的DJ团队空降...",
          commission: 20
        },
        {
          image: "/static/party-images/海报横版1.jpg",
          isFree: true,
          date: "下周三 · 14:00",
          title: "AIGC 创作者下午茶",
          description: "探讨MJ V6新功能与落地案例。",
          points: 50
        },
        {
          image: "/static/party-images/海报横版1.jpg",
          price: 299,
          isFree: false,
          date: "11月24日",
          title: "沉浸式戏剧《无人生还》",
          description: "打破舞台界限...",
          commission: 30
        }
      ],
      experts: [
        {
          avatar: "/static/party-images/照片1.jpg", // Placeholder
          name: "李维一",
          title: "交互设计专家",
          tags: [{ label: "Tech" }, { label: "Google" }]
        },
        {
          avatar: "/static/party-images/照片1.jpg",
          name: "Sara Zhang",
          title: "Web3 投资人",
          tags: [{ label: "VC" }, { label: "Crypto" }]
        },
        {
          avatar: "/static/party-images/照片1.jpg",
          name: "赵大力",
          title: "策展人",
          tags: [{ label: "Art" }]
        },
        {
          avatar: "/static/party-images/照片1.jpg",
          name: "Dr. Chen",
          title: "认知心理学",
          tags: [{ label: "Research" }]
        }
      ]
    }
  },
  methods: {
    // Add methods for navigation if needed
  }
}
</script>

<style lang="scss" scoped>
.party-container {
  min-height: 100vh;
  background-color: #f8fafc;
  padding-bottom: 40px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40px 20px 20px;
  background-color: #fff;
  
  .logo-text {
    font-size: 24px;
    font-weight: 900;
    color: #000;
  }
  
  .avatar-img {
    width: 40px;
    height: 40px;
    border-radius: 50%;
  }
}

.section {
  padding: 20px;
  margin-bottom: 20px;
}

.hero-swiper {
  height: 200px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  
  .swiper-item {
    width: 100%;
    height: 100%;
    position: relative;
    
    .slide-image {
      width: 100%;
      height: 100%;
      /* Zoom in and shift character to right (by aligning viewport to left) */
      transform: scale(1.1);
      transform-origin: center center;
      object-position: 25% center;
    }
    
    .slide-content {
      position: absolute;
      bottom: 20px;
      left: 20px;
      color: #fff;
      text-shadow: 0 2px 4px rgba(0,0,0,0.5);
      
      .slide-title {
        font-size: 24px;
        font-weight: bold;
        display: block;
      }
      .slide-desc {
        font-size: 14px;
        opacity: 0.9;
      }
    }
  }
}

.grid-menu-section {
  .grid-row {
    display: flex;
    gap: 15px;
    height: 200px;
  }
  
  .training-card {
    flex: 6;
    background: linear-gradient(135deg, #1e1e2f, #2d2d44);
    border-radius: 20px;
    padding: 20px;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: #fff;
    
    .card-icon {
      position: absolute;
      bottom: 10px;
      right: 10px;
      width: 80px;
      opacity: 0.8;
    }
  }
  
  .grid-col {
    flex: 4;
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .sm-card {
    flex: 1;
    background: #fff;
    border-radius: 20px;
    padding: 15px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .card-title {
    font-size: 16px;
    font-weight: bold;
    display: block;
  }
  
  .card-desc, .card-sub {
    font-size: 12px;
    opacity: 0.7;
    margin-top: 5px;
  }
  
  .training-card .card-title { font-size: 18px; }
}

.marquee-section {
  background: #000;
  padding: 15px 0;
  white-space: nowrap;
  
  .marquee-scroll {
    width: 100%;
  }
  
  .marquee-content {
    display: flex;
    align-items: center;
    padding-left: 20px;
  }
  
  .partner-item {
    margin-right: 30px;
    
    .partner-name {
      color: #fff;
      font-size: 14px;
      font-weight: bold;
      opacity: 0.8;
    }
  }
}

.events-section {
  .section-header {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    
    .section-title {
      font-size: 20px;
      font-weight: 900;
      color: #1f2937;
    }
    
    .hot-tag {
      margin-left: 10px;
      background: #000;
      color: #fff;
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 10px;
    }
  }
  
  .event-card {
    background: #fff;
    border-radius: 20px;
    overflow: hidden;
    margin-bottom: 20px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    display: flex;
    flex-direction: column;
    
    .card-image-wrapper {
        position: relative;
        height: 180px;
        .event-image { width: 100%; height: 100%; display: block; }
        .price-badge {
            position: absolute;
            top: 10px;
            right: 10px;
            background: rgba(0,0,0,0.6);
            backdrop-filter: blur(4px);
            padding: 4px 12px;
            border-radius: 20px;
            .badge-free { color: #fff; font-size: 12px; font-weight: bold; }
            .badge-price { color: #fff; font-size: 12px; font-weight: bold; }
        }
    }
    
    .card-body {
        padding: 15px 15px 10px;
        .event-title {
            font-size: 18px;
            font-weight: 900;
            color: #111827; /* Black text */
            margin-bottom: 6px;
            display: block;
            line-height: 1.4;
        }
        .event-desc {
            font-size: 12px;
            color: #6b7280;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow: hidden;
        }
    }
    
    .card-divider {
        position: relative;
        height: 1px;
        background: #fff;
        margin: 0 10px;
        
        .divider-line {
            border-top: 1px dashed #e5e7eb;
            width: 100%;
        }
    }
    
    .card-footer {
        padding: 15px;
        background-color: #f9fafb;
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .footer-left {
            display: flex;
            align-items: center;
            gap: 8px;
            
            .event-date {
                font-size: 16px; 
                font-weight: 900; 
                color: #000;
            }
            .commission-tag, .points-tag {
                font-size: 10px;
                background: #fff;
                border: 1px solid #e5e7eb;
                padding: 2px 6px;
                border-radius: 4px;
                color: #6b7280;
            }
        }
        
        .action-btn {
            background-color: #000;
            color: #fff;
            font-size: 12px;
            font-weight: bold;
            border-radius: 20px;
            padding: 0 20px;
            height: 32px;
            line-height: 32px;
            border: none;
            margin: 0;
        }
    }
  }
}

.experts-section {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 15px;
    
    .section-title {
      font-size: 20px;
      font-weight: 900;
      color: #1f2937;
    }
    
    .more-link {
      font-size: 12px;
      color: #6b7280;
    }
  }
  
  .experts-scroll {
    white-space: nowrap;
    
    .experts-list {
      display: flex;
      padding-bottom: 10px;
    }
  }
  
  .expert-card {
    width: 140px;
    background: #fff;
    border-radius: 16px;
    padding: 15px;
    margin-right: 15px;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    
    .expert-avatar-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      overflow: hidden;
      margin-bottom: 10px;
      background: #f3f4f6;
    }
    
    .expert-avatar {
      width: 100%;
      height: 100%;
    }
    
    .expert-name {
      font-size: 14px;
      font-weight: bold;
      color: #1f2937;
      margin-bottom: 2px;
    }
    
    .expert-title {
      font-size: 10px;
      color: #6b7280;
      margin-bottom: 8px;
    }
    
    .expert-tags {
      display: flex;
      gap: 4px;
      
      .expert-tag {
        font-size: 9px;
        background: #f3f4f6;
        color: #4b5563;
        padding: 2px 4px;
        border-radius: 4px;
      }
    }
  }
}

.footer-cta {
    padding: 20px;
    .join-btn {
        background-color: #000;
        color: #fff;
        border-radius: 30px;
        font-weight: bold;
    }
}
</style>
