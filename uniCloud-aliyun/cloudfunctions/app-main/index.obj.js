// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129

const homeController = require('./controllers/home')
const activityController = require('./controllers/activity')
const productController = require('./controllers/product')
const courseController = require('./controllers/course')
const guestController = require('./controllers/guest')
const shareTrackingController = require('./controllers/share-tracking')
const pointsController = require('./controllers/points')
const reviewController = require('./controllers/review')

module.exports = {
	_before: async function () {
		// 通用预处理：从 Token 中提取并设置全局用户身份
		const { authenticate } = require('auth-utils')
		this.auth = await authenticate(this)
		if (this.auth) {
			this.uid = this.auth.uid
			console.log(`[app-main] 认证成功, UID: ${this.uid}`)
		}
	},

	...homeController,
	...activityController,
	...productController,
	...courseController,
	...guestController,
	...shareTrackingController,
	...pointsController,
	...reviewController,
	// Explicitly export to ensure visibility if spread fails for some reason
	forceChangeBalance: pointsController.forceChangeBalance
}
