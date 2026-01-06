<template>
  <view class="review-tab">
    <ReviewList :reviewList="reviewList" />
  </view>
</template>

<script>
import ReviewList from './ReviewList.vue'

export default {
  name: 'ProfileReviewTab',
  components: {
    ReviewList
  },
  data() {
    return {
      reviewList: []
    }
  },
  mounted() {
    this.loadMyReviews()
  },
  methods: {
    async loadMyReviews() {
      try {
        const appMain = uniCloud.importObject('app-main')
        const res = await appMain.getMyReviews({
          page: 1,
          page_size: 20
        })
        
        if (res.code === 0 && res.data && res.data.reviews) {
          this.reviewList = res.data.reviews.map(review => {
            const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)
            const date = new Date(review.created_at)
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            
            return {
              targetName: review.target_name,
              targetIcon: review.target_icon || 'https://api.dicebear.com/7.x/shapes/svg?seed=' + (review.activity_id || review.product_id),
              stars: stars,
              content: review.review_text || '好评！',
              date: formattedDate,
              likes: review.helpful_count || 0,
              type: review.type,
              activityId: review.activity_id,
              productId: review.product_id,
              reviewId: review.review_id
            }
          })
        }
      } catch (error) {
        console.error('[ProfileReviewTab] 加载用户评价失败:', error)
        this.reviewList = []
      }
    }
  }
}
</script>

<style scoped>
.review-tab {
  padding-bottom: 40rpx;
}
</style>
