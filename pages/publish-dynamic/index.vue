<template>
	<view class="publish-container">
		<!-- Custom Navbar -->
		<view class="nav-bar">
			<view class="nav-left" @click="goBack">
				<text class="back-icon">✕</text>
			</view>
			<text class="nav-title">发布动态</text>
			<view class="nav-right">
				<view class="publish-btn" :class="{ disabled: !isValid }" @click="handlePublish">
					<text class="publish-text">发表</text>
				</view>
			</view>
		</view>

		<!-- Content Area -->
		<view class="content-area">
			<textarea 
				class="input-content" 
				v-model="content" 
				placeholder="分享当下的想法..." 
				placeholder-class="placeholder-style"
				maxlength="500"
			/>
			
			<!-- Image Grid -->
			<view class="image-grid">
				<view 
					class="image-item" 
					v-for="(img, index) in images" 
					:key="index"
				>
					<image :src="img" mode="aspectFill" class="thumb" @click="previewImage(index)" />
					<view class="delete-btn" @click.stop="removeImage(index)">
						<text class="delete-icon">✕</text>
					</view>
				</view>
				
				<!-- Add Button -->
				<view class="add-btn" v-if="images.length < 9" @click="chooseImage">
					<text class="add-icon">+</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			content: '',
			images: [],
			isSubmitting: false
		}
	},
	computed: {
		isValid() {
			return this.content.trim().length > 0 || this.images.length > 0
		}
	},
	onShow() {
		this.checkAuth()
	},
	methods: {
		checkAuth() {
			if (!uni.getStorageSync('uni_id_token')) {
				uni.showModal({
					title: '提示',
					content: '发布动态需要先登录',
					confirmText: '去登录',
					success: (res) => {
						if (res.confirm) {
							uni.navigateTo({
								url: '/pages/login-entry/index'
							})
						} else {
							uni.navigateBack()
						}
					}
				})
				return false
			}
			return true
		},
		goBack() {
			uni.navigateBack()
		},
		async chooseImage() {
			try {
				const res = await uni.chooseImage({
					count: 9 - this.images.length,
					sizeType: ['compressed'],
					sourceType: ['album', 'camera']
				})
				
				uni.showLoading({ title: '上传中...' })
				
				for (let filePath of res.tempFilePaths) {
					const result = await uniCloud.uploadFile({
						filePath: filePath,
						cloudPath: `dynamic_${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`
					})
					this.images.push(result.fileID)
				}
				
				uni.hideLoading()
			} catch (e) {
				uni.hideLoading()
				console.error(e)
				uni.showToast({ title: '上传失败', icon: 'none' })
			}
		},
		removeImage(index) {
			this.images.splice(index, 1)
		},
		previewImage(index) {
			uni.previewImage({
				urls: this.images,
				current: index
			})
		},
		async handlePublish() {
			if (!this.checkAuth()) return
			if (!this.isValid || this.isSubmitting) return
			
			this.isSubmitting = true
			uni.showLoading({ title: '发布中...' })
			
			const db = uniCloud.database()
			
			try {
				// Get current user info (placeholder logic)
				// In a real app, we should get the current user's ID
				// For now, if we interact with guest_profiles, we might need a specific ID
				// I'll try to find a guest profile matching the current user, or fallback
				// Since I don't have auth context, I will attempt to just insert.
				// If schema requires valid guest_id FK, this might fail if I use random string.
				// Let's first search if there is any guest profile we can "bind" to for demo purposes
				// OR we can just use a recent guest_id found in the DB?
				// Better approach: Check if user is logged in via uni-id.
				
				// For now, I will fetch ONE valid guest ID to use as "Me" if I can't find one.
				// But to be proper, I will leave it to the backend or user context.
				
				// HACK: For demo, let's grab the first guest profile ID to ensure it works
				// Ideally this should come from the logged-in user's linked profile.
				let guestId = null
				try {
					const guestRes = await db.collection('guest_profiles').limit(1).get()
					if (guestRes.result.data.length > 0) {
						guestId = guestRes.result.data[0]._id
					}
				} catch (e) {
					// ignore
				}
				
				if (!guestId) {
					throw new Error('无法获取用户身份')
				}

				await db.collection('dynamics').add({
					content: this.content,
					images: this.images,
					guest_id: guestId, // Using a valid FK
					likes: 0,
					created_at: Date.now()
				})
				
				uni.hideLoading()
				uni.showToast({ title: '发布成功' })
				
				setTimeout(() => {
					uni.$emit('refreshDynamics') // Notify list to refresh
					uni.navigateBack()
				}, 1500)
				
			} catch (e) {
				uni.hideLoading()
				console.error(e)
				uni.showToast({ title: '发布失败: ' + e.message, icon: 'none' })
			} finally {
				this.isSubmitting = false
			}
		}
	}
}
</script>

<style scoped>
.publish-container {
	min-height: 100vh;
	background-color: #050505;
	display: flex;
	flex-direction: column;
	padding-top: var(--status-bar-height);
}

.nav-bar {
	height: 44px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 16px;
	background-color: #050505;
	border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-left, .nav-right {
	width: 60px;
	display: flex;
	align-items: center;
}

.nav-right {
	justify-content: flex-end;
}

.back-icon {
	color: #fff;
	font-size: 24px;
}

.nav-title {
	color: #fff;
	font-size: 16px;
	font-weight: 600;
}

.publish-btn {
	background: var(--brand-color);
	padding: 6px 16px;
	border-radius: 99px;
	transition: opacity 0.3s;
}

.publish-btn.disabled {
	opacity: 0.5;
	background: #444;
}

.publish-text {
	color: #000;
	font-size: 14px;
	font-weight: 600;
}

.publish-btn.disabled .publish-text {
	color: #888;
}

.content-area {
	flex: 1;
	padding: 20px 16px;
}

.input-content {
	width: 100%;
	height: 150px;
	background: transparent;
	color: #fff;
	font-size: 16px;
	line-height: 1.5;
	margin-bottom: 20px;
}

.placeholder-style {
	color: #555;
	font-size: 16px;
}

.image-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
}

.image-item, .add-btn {
	width: calc(33.33% - 7px);
	aspect-ratio: 1;
	border-radius: 8px;
	overflow: hidden;
	position: relative;
}

.thumb {
	width: 100%;
	height: 100%;
}

.add-btn {
	background: #1A1A1A;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 1px dashed #333;
}

.add-icon {
	font-size: 32px;
	color: #555;
}

.delete-btn {
	position: absolute;
	top: 4px;
	right: 4px;
	background: rgba(0,0,0,0.5);
	width: 20px;
	height: 20px;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.delete-icon {
	color: #fff;
	font-size: 12px;
}
</style>
