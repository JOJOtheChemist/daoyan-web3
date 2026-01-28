<script>
	export default {
		onLaunch: async function(options) {
			console.log('App Launch', options)
			
			// 1. 处理邀请参数
			if (options && options.query) {
				// 1.1 直接参数 inviter_id
				if (options.query.inviter_id) {
					const inviterId = options.query.inviter_id
					console.log('[App] 捕获到邀请人ID:', inviterId)
					uni.setStorageSync('pending_inviter_id', inviterId)
				}
				// 1.2 扫码参数 scene (需要解码)
				if (options.query.scene) {
					const scene = decodeURIComponent(options.query.scene)
					console.log('[App] 捕获到扫码 Scene:', scene)
					
					// 解析 u=XXXXXX
					if (scene.indexOf('u=') === 0) {
						const code = scene.substring(2)
						try {
							const userCenter = uniCloud.importObject('user-center')
							const res = await userCenter.resolveInviteCode(code)
							if (res.code === 0 && res.data && res.data.inviter_id) {
								console.log('[App] 短码解析成功:', res.data.inviter_id)
								uni.setStorageSync('pending_inviter_id', res.data.inviter_id)
                                
                                // [NEW] 跳转到邀请人的个人主页 (方便关注)
                                setTimeout(() => {
                                    uni.navigateTo({
                                        url: `/pages/user-profile/user-profile?id=${res.data.inviter_id}`
                                    })
                                }, 500) // 稍微延迟确保页面栈初始化
							}
						} catch (e) {
							console.error('[App] 短码解析失败:', e)
						}
					}
                    // 兼容 i=UID (如果未来需要)
                    else if (scene.indexOf('i=') === 0) {
                        const uid = scene.substring(2)
                        console.log('[App] 识别到直接UID:', uid)
                        uni.setStorageSync('pending_inviter_id', uid)
                    }
                    // [NEW] 嘉宾分享码 g=GuestID
                    else if (scene.indexOf('g=') === 0) {
                        const guestId = scene.substring(2)
                        console.log('[App] 识别到嘉宾分享码:', guestId)
                        setTimeout(() => {
                            uni.navigateTo({
                                url: `/pages/user-profile/user-profile?id=${guestId}`
                            })
                        }, 500)
                    }
				}
			}
			
			// 2. 如果已登录且有待绑定邀请人，尝试绑定
			const token = uni.getStorageSync('uni_id_token')
			const pendingInviterId = uni.getStorageSync('pending_inviter_id')
			
			if (token && pendingInviterId) {
				try {
					console.log('[App] 检测到登录状态与邀请缓存，尝试绑定...')
					const userCenter = uniCloud.importObject('user-center')
					await userCenter.bindInviter({
						inviterId: pendingInviterId
					})
					// 绑定成功或已绑定，清除缓存
					uni.removeStorageSync('pending_inviter_id')
				} catch (e) {
					console.error('[App] 自动绑定失败:', e)
				}
			}
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		methods: {
			getUid() {
				return uni.getStorageSync('uni_id') || uni.getStorageSync('uid')
			}
		}
	}
</script>

<style>
	/*每个页面公共css */
	
	/* 全局 box-sizing */
	view, scroll-view, text {
		box-sizing: border-box;
	}
	
	/* 全局隐藏滚动条 */
	page {
		-ms-overflow-style: none; /* IE 和 Edge */
		scrollbar-width: none; /* Firefox */
	}
	
	page::-webkit-scrollbar {
		display: none; /* Chrome, Safari, Opera */
		width: 0;
		height: 0;
	}
	
	/* 隐藏所有滚动容器的滚动条 */
	scroll-view::-webkit-scrollbar,
	.scroll-container::-webkit-scrollbar,
	::-webkit-scrollbar {
		display: none;
		width: 0;
		height: 0;
	}

    /* Global CSS Variables */
    page {
        --brand-color: #F9C830;
        --brand-color-rgb: 249, 200, 48;
        --brand-secondary: #3A41C6;
        --brand-secondary-rgb: 58, 65, 198;
    }
</style>
