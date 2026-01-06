<template>
	<view class="creator-manager">
		<view class="section-title">产品主创团队</view>
		<view class="section-desc">请输入主创人员的姓名、用户ID或UID尾号进行添加。</view>

		<view class="creator-list">
			<view 
				class="creator-chip" 
				v-for="(creator, index) in creators" 
				:key="creator._id"
			>
				<image 
					class="creator-avatar" 
					:src="creator.avatar || defaultAvatar" 
					mode="aspectFill"
				/>
				<text class="creator-name">{{ creator.name }}</text>
				<view class="remove-btn" @click="removeCreator(index)">×</view>
			</view>
		</view>

		<view class="input-row">
			<input 
				class="creator-input"
				v-model="inputKeyword"
				placeholder="输入姓名、ID或UID尾号查找"
				placeholder-class="input-placeholder"
				@confirm="addCreator"
			/>
			<view class="add-btn" @click="addCreator" :class="{ disabled: !inputKeyword.trim() }">
				添加
			</view>
		</view>
	</view>
</template>

<script>
export default {
	props: {
		value: {
			type: Array,
			default: () => []
		}
	},
	data() {
		return {
			inputKeyword: '',
			creators: [],
			defaultAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'
		}
	},
	watch: {
		value: {
			immediate: true,
			handler(val) {
				this.creators = val || []
			}
		},
		creators: {
			handler(val) {
				this.$emit('input', val)
			},
			deep: true
		}
	},
	mounted() {
		this.initCurrentUser()
	},
	methods: {
		async initCurrentUser() {
			// Check if we already have creators, if not, try to add current user
			if (this.creators.length > 0) return

			try {
				const db = uniCloud.database()
				const { result } = await db.collection('uni-id-users')
					.where({ _id: uniCloud.getCurrentUserInfo().uid })
					.field({ _id: true, nickname: true, avatar: true, guest_id: true })
					.get()
				
				if (result.data && result.data.length > 0) {
					const user = result.data[0]
					
					// If user already associated with guest profile, fetch that
					if (user.guest_id) {
						// We can just call our findOrCreate to handle the logic cleanly
						this.addCreatorByKeyword(user._id)
					} else {
						// Otherwise verify via findOrCreate using UID which will auto-create proper guest profile
						this.addCreatorByKeyword(user._id)
					}
				}
			} catch (e) {
				console.error('Auto-fill current user failed', e)
			}
		},

		async addCreator() {
			if (!this.inputKeyword.trim()) return
			await this.addCreatorByKeyword(this.inputKeyword)
			this.inputKeyword = ''
		},

		async addCreatorByKeyword(keyword) {
			uni.showLoading({ title: '查找/创建中...' })
			try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.findOrCreate({ keyword })
				
				if (res.code === 0 && res.data) {
					// Check for duplicates
					const exists = this.creators.some(c => c._id === res.data._id)
					if (!exists) {
						this.creators.push(res.data)
						uni.showToast({ title: '已添加', icon: 'success' })
					} else {
						uni.showToast({ title: '已在列表中', icon: 'none' })
					}
				} else {
					uni.showToast({ title: res.message || '操作失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '网络错误', icon: 'none' })
				console.error(e)
			} finally {
				uni.hideLoading()
			}
		},

		removeCreator(index) {
			this.creators.splice(index, 1)
		}
	}
}
</script>

<style scoped>
.creator-manager {
	margin-top: 40rpx;
	padding: 30rpx;
	background: rgba(255, 255, 255, 0.02);
	border-radius: 20rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.05);
}

.section-title {
	font-size: 28rpx;
	font-weight: 600;
	color: rgba(255, 255, 255, 0.9);
	margin-bottom: 10rpx;
}

.section-desc {
	font-size: 22rpx;
	color: rgba(255, 255, 255, 0.4);
	margin-bottom: 24rpx;
}

.creator-list {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
	margin-bottom: 24rpx;
}

.creator-chip {
	display: flex;
	align-items: center;
	background: rgba(255, 255, 255, 0.1);
	border-radius: 100rpx;
	padding: 6rpx 12rpx 6rpx 6rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.creator-avatar {
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	margin-right: 12rpx;
	background: #333;
}

.creator-name {
	font-size: 24rpx;
	color: #FFF;
	margin-right: 12rpx;
}

.remove-btn {
	width: 32rpx;
	height: 32rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.2);
	color: #FFF;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
}

.input-row {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.creator-input {
	flex: 1;
	height: 80rpx;
	background: rgba(0, 0, 0, 0.3);
	border: 1rpx solid rgba(255, 255, 255, 0.1);
	border-radius: 12rpx;
	padding: 0 24rpx;
	font-size: 26rpx;
	color: #FFF;
}

.input-placeholder {
	color: rgba(255, 255, 255, 0.3);
}

.add-btn {
	width: 120rpx;
	height: 80rpx;
	background: #CCFF00;
	color: #000;
	font-size: 26rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 12rpx;
	transition: opacity 0.3s;
}

.add-btn.disabled {
	opacity: 0.5;
	background: rgba(255, 255, 255, 0.1);
	color: rgba(255, 255, 255, 0.3);
}
</style>
