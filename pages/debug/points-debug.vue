<template>
	<view class="debug-page">
		<view class="header">
			<text class="title">🔧 积分调试工具</text>
		</view>
		
		<view class="info-card">
			<view class="info-row">
				<text class="label">用户ID:</text>
				<text class="value">{{ userId || '未登录' }}</text>
			</view>
			<view class="info-row">
				<text class="label">当前积分:</text>
				<text class="value highlight">{{ currentScore }}</text>
			</view>
		</view>
		
		<view class="action-card">
			<text class="card-title">手动增加积分</text>
			
			<view class="input-row">
				<text class="input-label">积分数量:</text>
				<input class="input" type="number" v-model.number="pointsToAdd" placeholder="输入积分数量" />
			</view>
			
			
			<button class="btn-primary" @click="addPoints">增加积分</button>
            <button class="btn-info" style="margin-top:20rpx" @click="forceAddPoints">管理员强制增加 (不走事务)</button>
		</view>

        <view class="info-card">
			<view class="info-row">
				<text class="label">当前余额:</text>
				<text class="value highlight">¥{{ currentBalanceYuan }}</text>
			</view>
		</view>

        <view class="action-card">
			<text class="card-title">手动增加余额 (发钱)</text>
			
			<view class="input-row">
				<text class="input-label">金额(元):</text>
				<input class="input" type="digit" v-model.number="balanceToAdd" placeholder="输入金额(元)" />
			</view>
			
            <button class="btn-primary" style="background:#10b981; color:#fff" @click="forceAddBalance">强制发放余额</button>
		</view>
		
		<view class="action-card">
			<text class="card-title">测试分享浏览</text>
			<button class="btn-secondary" @click="testShareView">模拟分享浏览（给自己加1分）</button>
		</view>
		
		<view class="log-card">
			<text class="card-title">操作日志</text>
			<scroll-view class="log-scroll" scroll-y>
				<view v-for="(log, index) in logs" :key="index" class="log-item">
					<text class="log-time">{{ log.time }}</text>
					<text :class="['log-msg', log.success ? 'success' : 'error']">{{ log.message }}</text>
				</view>
			</scroll-view>
		</view>
		
		<view class="action-card">
			<text class="card-title">查看数据库</text>
			<button class="btn-info" @click="checkDatabase">检查数据库记录</button>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			// 默认空，自动获取
			userId: '6956d316816a3fc7986825dc', 
			currentScore: 0,
            currentBalance: 0, // In Cents
			pointsToAdd: 1,
            balanceToAdd: 100, // Yuan (default)
			logs: []
		}
	},
	computed: {
        currentBalanceYuan() {
            return this.currentBalance.toString()
        }
    },
	onLoad() {
		this.loadUserInfo()
        this.addLog(`初始化...`)
	},
	methods: {
        async getCurrentUserId() {
            try {
                // 尝试从本地存储获取 uni_id_token (依赖 uni-id-pages 或自定义逻辑)
                // 这里我们也可以调用一个简单的云函数来获取 context.AUTH.uid
                const appMain = uniCloud.importObject('app-main')
                // 假设我们有一个 checkAuth 之类的方法，或者直接用 getDebugInfo 但不传 userId
                // 修改 app-main/controllers/points.js 的 getDebugInfo 支持不传 userId (使用 auth)
                
                // 临时方案：直接看 uni-id-pages 的 store 或者是 storage
                const token = uni.getStorageSync('uni_id_token')
                if (!token) {
                     this.addLog('本地未发现登录 token，请手动输入 UserID 或先登录', false)
                     return null
                }
                
                // 如果有 token，我们可以试着解析，但最稳妥是让云端返回
                // 这里我们先保留硬编码作为 fallback，但允许用户输入
                // 或者我们调用 user-center
                const userCenter = uniCloud.importObject('user-center')
                const userInfo = await userCenter.getUserInfo()
                if (userInfo.code === 0 && userInfo.userInfo._id) {
                    return userInfo.userInfo._id
                }
            } catch (e) {
                console.error(e)
            }
            return '6956d316816a3fc7986825dc' // Fallback to hardcoded if all else fails
        },
		addLog(message, success = true) {
			const now = new Date()
			const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
			this.logs.unshift({
				time,
				message,
				success
			})
			if (this.logs.length > 20) {
				this.logs.pop()
			}
		},
		
		async loadUserInfo() {
			try {
                if (!this.userId) {
                    const fetchedId = await this.getCurrentUserId()
                    if (fetchedId) {
                        this.userId = fetchedId
                        this.addLog(`获取到用户ID: ${this.userId}`)
                    }
                }
                
                // 尝试刷新 currentScore (通过 checkDatabase 逻辑)
                await this.checkDatabase()
			} catch (e) {
				this.addLog(`加载用户信息失败: ${e.message}`, false)
			}
		},
		
		async addPoints() {
			if (!this.userId) {
				uni.showToast({ title: '请输入用户ID', icon: 'none' })
				return
			}
			
			if (!this.pointsToAdd || this.pointsToAdd <= 0) {
				uni.showToast({ title: '请输入有效的积分数量', icon: 'none' })
				return
			}
			
			uni.showLoading({ title: '处理中...' })
			this.addLog(`开始增加 ${this.pointsToAdd} 积分...`)
			
			try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.changePoints({
                    userId: this.userId, // 传递硬编码的 userId
					amount: this.pointsToAdd,
					reason: 'debug_manual',
					description: `调试工具手动增加积分`,
					relatedId: 'debug'
				})
				
				uni.hideLoading()
				
				if (res.code === 0) {
                    const newScore = res.data && res.data.score !== undefined ? res.data.score : '未知'
					this.addLog(`✅ 积分增加成功！新积分: ${newScore}`)
					if (res.data && res.data.score !== undefined) {
                        this.currentScore = res.data.score
                    } else {
                         // 如果 score 没在 data 里，尝试重新加载
                         await this.checkDatabase()
                    }
					uni.showToast({ title: '积分增加成功', icon: 'success' })
				} else {
					this.addLog(`❌ 积分增加失败: ${res.message}`, false)
					uni.showToast({ title: res.message, icon: 'none' })
				}
			} catch (error) {
				uni.hideLoading()
				this.addLog(`❌ 请求失败: ${error.message}`, false)
				console.error('增加积分失败:', error)
				uni.showToast({ title: '操作失败', icon: 'none' })
			}
		},

        async forceAddPoints() {
            if (!this.userId) {
				uni.showToast({ title: '请输入用户ID', icon: 'none' })
				return
			}
            
            uni.showLoading({ title: '强制修改中...' })
			this.addLog(`开始强制增加 ${this.pointsToAdd} 积分...`)

            try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.forceChangePoints({
                    userId: this.userId,
					amount: this.pointsToAdd
				})
				
				uni.hideLoading()
				
				if (res.code === 0) {
					this.addLog(`✅ 强制增加成功！新积分: ${res.data?.score}`)
                    this.currentScore = res.data?.score
					uni.showToast({ title: '强制增加成功', icon: 'success' })
				} else {
					this.addLog(`❌ 强制增加失败: ${res.message}`, false)
					uni.showToast({ title: res.message, icon: 'none' })
				}
			} catch (error) {
				uni.hideLoading()
				this.addLog(`❌ 请求失败: ${error.message}`, false)
				console.error('强制增加失败:', error)
			}
        },

        async forceAddBalance() {
            if (!this.userId) {
				uni.showToast({ title: '请输入用户ID', icon: 'none' })
				return
			}
            
            uni.showLoading({ title: '发放余额中...' })
			this.addLog(`开始发放余额 ${this.balanceToAdd} 元...`)

            try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.forceChangeBalance({
                    userId: this.userId,
					amount: this.balanceToAdd
				})
				
				uni.hideLoading()
				
				if (res.code === 0) {
					this.addLog(`✅ 余额发放成功！新余额: ${res.data?.balanceRaw}`)
                    this.currentBalance = res.data?.balance || (this.currentBalance + this.balanceToAdd)
					uni.showToast({ title: '余额发放成功', icon: 'success' })
                    // Refresh
                    this.checkDatabase()
				} else {
					this.addLog(`❌ 余额发放失败: ${res.message}`, false)
					uni.showToast({ title: res.message, icon: 'none' })
				}
			} catch (error) {
				uni.hideLoading()
				this.addLog(`❌ 请求失败: ${error.message}`, false)
				console.error('余额发放失败:', error)
			}
        },
		
		async testShareView() {
			if (!this.userId) {
				uni.showToast({ title: '请先登录', icon: 'none' })
				return
			}
			
			uni.showLoading({ title: '测试中...' })
			this.addLog('开始测试分享浏览...')
			
			try {
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.recordActivityView({
					activityId: '69535754eef9cb29988a1c2b',
					referrerId: this.userId  // 用自己的ID作为转发者
				})
				
				uni.hideLoading()
				
				if (res.code === 0) {
					this.addLog(`✅ 分享浏览记录成功，积分奖励: ${res.data?.points_awarded || 0}`)
					// 刷新积分
					await this.loadUserInfo()
				} else {
					this.addLog(`❌ 分享浏览失败: ${res.message}`, false)
				}
			} catch (error) {
				uni.hideLoading()
				this.addLog(`❌ 测试失败: ${error.message}`, false)
				console.error('测试分享浏览失败:', error)
			}
		},
		
		async checkDatabase() {
			uni.showLoading({ title: '查询中...' })
			this.addLog('开始检查数据库...')
			
			try {
                // 改用云函数调用，绕过前端数据库权限限制
				const appMain = uniCloud.importObject('app-main')
				const res = await appMain.getDebugInfo({
                    userId: this.userId
                })
                
                if (res.code === 0) {
                    const data = res.data
                    if (data.user) {
                        const score = data.user.score
                        this.addLog(`uni-id-users 表 score 字段: ${score !== undefined ? score : '未设置'}`)
                        this.currentScore = score || 0
                        
                        const balance = data.user.balance
                        this.addLog(`uni-id-users 表 balance 字段: ${balance !== undefined ? balance : '未设置'}`)
                        this.currentBalance = balance || 0
                    } else {
                        this.addLog(`未找到用户记录: ${this.userId}`, false)
                    }
                    
                    this.addLog(`user_points_logs 表记录数: ${data.logsCount}`)
                    this.addLog(`share_views 表记录数: ${data.viewsCount}`)
                    
                    uni.showToast({ title: '检查完成', icon: 'success' })
                } else {
                    this.addLog(`❌ 查询失败: ${res.message}`, false)
                    uni.showToast({ title: res.message, icon: 'none' })
                }
                
                uni.hideLoading()
			} catch (error) {
				uni.hideLoading()
				this.addLog(`❌ 查询失败: ${error.message}`, false)
				console.error('查询数据库失败:', error)
			}
		}
	}
}
</script>

<style scoped>
page {
	background: #050505;
}

.debug-page {
	min-height: 100vh;
	padding: 40rpx;
	color: #F1F1F1;
}

.header {
	margin-bottom: 40rpx;
	text-align: center;
}

.title {
	font-size: 48rpx;
	font-weight: 800;
	color: #CCFF00;
}

.info-card, .action-card, .log-card {
	background: rgba(255, 255, 255, 0.05);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 24rpx;
	padding: 32rpx;
	margin-bottom: 32rpx;
}

.card-title {
	font-size: 32rpx;
	font-weight: 700;
	color: #CCFF00;
	display: block;
	margin-bottom: 24rpx;
}

.info-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16rpx;
}

.label {
	font-size: 28rpx;
	color: #94a3b8;
}

.value {
	font-size: 28rpx;
	color: #F1F1F1;
	font-weight: 600;
}

.highlight {
	color: #CCFF00;
	font-size: 36rpx;
	font-weight: 800;
}

.input-row {
	display: flex;
	align-items: center;
	margin-bottom: 24rpx;
}

.input-label {
	font-size: 28rpx;
	color: #F1F1F1;
	margin-right: 20rpx;
	min-width: 160rpx;
}

.input {
	flex: 1;
	background: rgba(255, 255, 255, 0.1);
	border: 1px solid rgba(255, 255, 255, 0.2);
	border-radius: 12rpx;
	padding: 20rpx;
	color: #F1F1F1;
	font-size: 28rpx;
}

.btn-primary, .btn-secondary, .btn-info {
	width: 100%;
	height: 88rpx;
	border-radius: 44rpx;
	font-size: 30rpx;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	margin: 0;
	padding: 0;
}

.btn-primary {
	background: #CCFF00;
	color: #050505;
	box-shadow: 0 4rpx 16rpx rgba(204, 255, 0, 0.3);
}

.btn-secondary {
	background: rgba(58, 65, 198, 0.8);
	color: #F1F1F1;
	box-shadow: 0 4rpx 16rpx rgba(58, 65, 198, 0.3);
}

.btn-info {
	background: rgba(255, 255, 255, 0.1);
	color: #CCFF00;
	border: 2px solid #CCFF00;
}

.btn-primary:active, .btn-secondary:active, .btn-info:active {
	opacity: 0.8;
	transform: scale(0.98);
}

.log-card {
	height: 600rpx;
}

.log-scroll {
	height: 500rpx;
}

.log-item {
	padding: 16rpx 0;
	border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.log-time {
	font-size: 24rpx;
	color: #64748b;
	display: block;
	margin-bottom: 8rpx;
}

.log-msg {
	font-size: 26rpx;
	display: block;
}

.log-msg.success {
	color: #10b981;
}

.log-msg.error {
	color: #ef4444;
}
</style>
