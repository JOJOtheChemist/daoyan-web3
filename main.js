import App from './App'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'

// [Global Mixin] 自动注入全局用户、登录状态，方便页面判断
Vue.mixin({
  data() {
    return {
      global_uid: '',      // 当前登录用户的 UID
      isLoggedIn: false,   // 是否已登录
      global_userInfo: {}  // 用户信息
    }
  },
  onShow() {
    // 每次进入页面都刷新一次登录状态
    const token = uni.getStorageSync('uni_id_token')
    const userId = uni.getStorageSync('userId') || uni.getStorageSync('user_id')
    const userInfo = uni.getStorageSync('userInfo')

    if (token && (userId || token.length > 20)) {
      this.isLoggedIn = true
      if (userId) {
        this.global_uid = userId
      } else {
        // 尝试从 token 中提取 uid (简单 base64 提取，不依赖 atob)
        try {
          const parts = token.split('.')
          if (parts.length === 3) {
            // 简单的 base64 解码逻辑 (仅提取 uid 字符串)
            const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
            // 在小程序中，如果没有 atob，我们通常会有 uni_id_token_payload 缓存
            const payload = uni.getStorageSync('uni_id_token_payload')
            if (payload && payload.uid) {
              this.global_uid = payload.uid
            }
          }
        } catch (e) {
          console.error('[Global Mixin] Parse token failed', e)
        }
      }
      this.global_userInfo = userInfo || {}
    } else {
      this.isLoggedIn = false
      this.global_uid = ''
      this.global_userInfo = {}
    }

    if (this.isLoggedIn) {
      console.log(`[Global Mixin] 用户已登录: ${this.global_uid}`)
    }
  }
})

const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  return {
    app
  }
}
// #endif