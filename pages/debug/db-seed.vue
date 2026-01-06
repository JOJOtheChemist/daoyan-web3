<template>
  <view class="container">
    <view class="header">
      <text class="title">DB Seed - Co-builder User</text>
    </view>
    
    <view class="content">
      <text class="description">Click the button below to seed/update the specific user as a CO-BUILDER (and Student).</text>
      <text class="warning">Target: JOJO (oXLR...)</text>
      
      <button type="primary" :loading="loading" @click="seedUser">Seed Co-builder User</button>
      
      <view v-if="result" class="result">
        <text>Result:</text>
        <text class="json">{{ JSON.stringify(result, null, 2) }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: false,
      result: null,
      userData: {
        "wx_openid": {
          "mp-weixin": "oXLRGvkuATxOj4HVKPVH4Phl7zHE"
        },
        "nickname": "JOJO",
        "avatar": "https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/cloudstorage/179733d7-c9a0-477c-889a-9e53f2dd2523.jpg",
        "role": [
          "user"
        ],
        "register_date": 1767297814183,
        "last_login_date": 1767687059005,
        "guest_id": "6952bba6f2949c96897b8ea5",
        "my_invite_code": "YX8EP7",
        "invite_qrcode": {
          "created_at": 1767457818704,
          "scene": "u=YX8EP7",
          "url": "https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/cloudstorage/4e11f018-5a2c-4b0a-b487-63605965c9d1.png"
        },
        "bio": "创业者，超级个体，垂类AI智能体的全栈开发者+设计师。",
        "identities": [
          "创业者",
          "行业专家",
          "开发者",
          "设计师"
        ],
        "social_links": [
          {
            "type": "wechat",
            "value": "jojo4china"
          }
        ],
        "last_score_update_date": 1767634413318,
        "score": 5,
        "share_qrcode": {
          "created_at": 1767679509264,
          "url": "https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/cloudstorage/0e630560-1084-4a02-8f32-b3ea7b60556a.png"
        },
        "type": [
          "user",
          "guest",
          "student",
          "co_builder"
        ]
      }
    };
  },
  methods: {
    async seedUser() {
      this.loading = true;
      this.result = null;
      
      try {
        const res = await uniCloud.callFunction({
          name: 'debug-seed-user',
          data: {
            userData: this.userData
          }
        });
        
        console.log('Seed result:', res);
        this.result = res.result;
        
        uni.showToast({
          title: 'Success',
          icon: 'success'
        });
        
      } catch (e) {
        console.error('Seed error:', e);
        this.result = e;
        uni.showToast({
          title: 'Error',
          icon: 'none'
        });
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style>
.container {
  padding: 20px;
}
.header {
  margin-bottom: 30px;
}
.title {
  font-size: 24px;
  font-weight: bold;
}
.content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.description {
  font-size: 14px;
  color: #666;
}
.warning {
  font-size: 14px;
  color: #ff9800;
  font-weight: bold;
}
.result {
  margin-top: 20px;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
}
.json {
  font-family: monospace;
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
