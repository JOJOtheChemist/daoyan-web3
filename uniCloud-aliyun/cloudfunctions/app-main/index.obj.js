// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
module.exports = {
	_before: function () {
		// 通用预处理
	},

	/**
	 * 获取首页聚合数据
	 * @returns {Object} 包含Banner、精选嘉宾、热门活动等
	 */
	async getHomeData() {
		const db = uniCloud.database()
		const _ = db.command

		// 获取热门活动 (状态=1 报名中 或 状态=3 已结束)
		const activities = await db.collection('activities')
			.where({
				status: _.in([1, 3])
			})
			.orderBy('start_date', 'desc')
			.limit(6)
			.get()

		// 获取精选嘉宾 (type数组包含'guest')
		const guests = await db.collection('guest_profiles')
			.where({
				type: 'guest'
			})
			.orderBy('order', 'desc')
			.limit(10)
			.get()

		// 获取导师/专家 (type数组包含'expert'或'mentor')
		const mentors = await db.collection('guest_profiles')
			.where(
				_.or([
					{ type: 'expert' },
					{ type: 'mentor' }
				])
			)
			.orderBy('order', 'desc')
			.limit(10)
			.get()

		// 获取核心团队 (type数组包含'core_team')
		const coreTeam = await db.collection('guest_profiles')
			.where({
				type: 'core_team'
			})
			.orderBy('order', 'desc')
			.limit(8)
			.get()

		// 获取合作伙伴 (Logos)
		const partners = await db.collection('partners')
			.orderBy('order', 'desc')
			.limit(12)
			.get()

		return {
			code: 0,
			data: {
				activities: activities.data,
				guests: guests.data,
				mentors: mentors.data,
				coreTeam: coreTeam.data,
				partners: partners.data
			}
		}
	},

	/**
	 * 获取活动列表（分页）
	 * @param {String} tag - 筛选标签
	 * @param {Number} page - 页码
	 * @param {Number} pageSize - 每页数量
	 */
	async getActivityList({ tag = '', page = 1, pageSize = 10 } = {}) {
		const db = uniCloud.database()
		const _ = db.command

		let whereCondition = {
			status: _.in([1, 2, 3]) // 排除草稿
		}

		if (tag) {
			whereCondition.tags = tag
		}

		const result = await db.collection('activities')
			.where(whereCondition)
			.orderBy('start_date', 'desc')
			.skip((page - 1) * pageSize)
			.limit(pageSize)
			.get()

		const total = await db.collection('activities')
			.where(whereCondition)
			.count()

		return {
			code: 0,
			data: {
				list: result.data,
				total: total.total,
				page,
				pageSize
			}
		}
	},

	/**
	 * 获取活动详情
	 * @param {String} id - 活动ID
	 */
	async getActivityDetail({ id }) {
		console.log('--- getActivityDetail Start ---');
		console.log('Input ID:', id);

		if (!id) {
			return {
				code: -1,
				message: '活动ID不能为空'
			}
		}

		const db = uniCloud.database()
		try {
			// 使用 doc().get() 获取主键及其内容
			const actRes = await db.collection('activities').doc(id).get()

			console.log('Query Result count:', actRes.data ? actRes.data.length : 0);

			if (!actRes.data || actRes.data.length === 0) {
				// 尝试模糊匹配或检查是否存在该 ID
				console.error(`Activity not found for ID: ${id}`);
				return {
					code: -1,
					message: `活动不存在 (ID: ${id})`
				}
			}

			const activity = actRes.data[0];
			console.log('Fetched Activity Title:', activity.title);

			// 如果有嘉宾ID列表，获取嘉宾详情
			if (activity.speakers && activity.speakers.length > 0) {
				try {
					const guestRes = await db.collection('guest_profiles')
						.where({
							_id: db.command.in(activity.speakers)
						})
						.get()
					activity.speaker_details = guestRes.data || [];
					console.log(`Fetched ${activity.speaker_details.length} speakers`);
				} catch (guestErr) {
					console.error('Fetch speakers error:', guestErr);
					activity.speaker_details = [];
				}
			}

			// 获取动态报名统计
			try {
				const statsRes = await this.getActivityRegistrationStats({ id });
				if (statsRes.code === 0) {
					activity.registration_stats = statsRes.data;
				}
			} catch (statsErr) {
				console.error('Fetch stats error:', statsErr);
			}

			return {
				code: 0,
				data: activity
			}
		} catch (e) {
			console.error('getActivityDetail Error:', e);
			return {
				code: -1,
				message: '查询详情异常: ' + e.message
			}
		}
	},

	/**
	 * 获取活动的动态报名统计
	 * @param {String} id - 活动ID
	 */
	async getActivityRegistrationStats({ id }) {
		if (!id) return { code: -1, message: 'ID missing' };
		const db = uniCloud.database();
		const _ = db.command;

		try {
			// 1. 获取基础活动信息 (获取总名额和嘉宾)
			const actRes = await db.collection('activities').doc(id).get();
			if (!actRes.data || actRes.data.length === 0) return { code: -1, message: 'Activity not found' };
			const activity = actRes.data[0];

			// 2. 获取所有有效报名记录
			const regRes = await db.collection('registrations')
				.where({ activity_id: id, status: 1 })
				.get();
			const registrations = regRes.data || [];

			// 3. 获取所有嘉宾信息
			let speakers = [];
			if (activity.speakers && activity.speakers.length > 0) {
				const guestRes = await db.collection('guest_profiles')
					.where({ _id: _.in(activity.speakers) })
					.get();
				speakers = guestRes.data || [];
			}

			// 4. 汇总统计
			// 嘉宾自动算作已报名
			const currentCount = registrations.length + speakers.length;
			const totalCount = (activity.registration_stats && activity.registration_stats.total) || 100;

			// 汇总身份占比
			const identityCounts = {};

			// 统计报名者的身份
			registrations.forEach(r => {
				if (r && r.identity) {
					const iden = r.identity || '其他';
					identityCounts[iden] = (identityCounts[iden] || 0) + 1;
				}
			});

			// 统计嘉宾的身份 (嘉宾的 identities 是个数组)
			speakers.forEach(s => {
				if (s) {
					const idens = s.identities || ['行业专家'];
					if (Array.isArray(idens)) {
						idens.forEach(iden => {
							identityCounts[iden] = (identityCounts[iden] || 0) + 1;
						});
					} else {
						identityCounts[String(idens)] = (identityCounts[String(idens)] || 0) + 1;
					}
				}
			});

			// 转换为前端需要的 ratios 格式
			const colorMap = {
				'投资人': '#CCFF00',
				'创业者': '#3A41C6',
				'行业专家': '#6C5DD3',
				'运营者': '#FF6B6B',
				'开发者': '#2D9CDB',
				'自媒体': '#F2994A',
				'设计师': '#4ADE80'
			};

			const divisor = currentCount || 1; // 防止除以0
			const ratios = Object.keys(identityCounts).map(label => {
				return {
					label,
					value: Math.round((identityCounts[label] / divisor) * 100) || 0,
					color: colorMap[label] || '#999999'
				}
			});

			return {
				code: 0,
				data: {
					current: currentCount,
					total: totalCount,
					ratios: ratios.sort((a, b) => b.value - a.value)
				}
			};

		} catch (e) {
			console.error('getActivityRegistrationStats Error:', e);
			return { code: -1, message: '统计异常: ' + e.message };
		}
	},

	/**
	 * 获取AI装备列表
	 */
	/**
	 * 获取产品详情
	 * @param {String} id - 产品ID
	 */
	async getProductDetail({ id }) {
		if (!id) {
			return {
				code: -1,
				message: '产品ID不能为空'
			}
		}

		const db = uniCloud.database()
		try {
			const result = await db.collection('products')
				.where({
					_id: id
				})
				.get()

			if (!result.data || result.data.length === 0) {
				return {
					code: -1,
					message: '产品不存在'
				}
			}

			const product = result.data[0];
			console.log('Found product:', product.name, 'Founders ID list:', product.founders);

			// 如果有创始人ID列表，获取创始人详情 (从 guest_profiles 获取)
			if (product.founders && product.founders.length > 0) {
				const _ = db.command;
				const founderRes = await db.collection('guest_profiles')
					.where({
						_id: _.in(product.founders)
					})
					.get()
				product.founder_details = founderRes.data;
				console.log('Fetched founder details count:', founderRes.data.length);
			}

			return {
				code: 0,
				data: product
			}
		} catch (e) {
			console.error('Product Detail Query Error:', e);
			return {
				code: -1,
				message: '查询异常'
			}
		}
	},

	/**
	 * 获取AI装备列表
	 */
	async getProducts() {
		const db = uniCloud.database()

		const result = await db.collection('products')
			.orderBy('order', 'desc')
			.orderBy('created_at', 'desc')
			.get()

		return {
			code: 0,
			data: result.data
		}
	},

	/**
	 * 获取课程列表
	 */
	async getCourses() {
		const db = uniCloud.database()

		const result = await db.collection('courses')
			.orderBy('order', 'desc')
			.orderBy('created_at', 'desc')
			.get()

		return {
			code: 0,
			data: result.data
		}
	},

	/**
	 * 获取嘉宾/专家详情 (兼容普通用户ID)
	 * @param {String} id - 嘉宾ID 或 用户ID
	 */
	async getGuestProfile({ id }) {
		if (!id) {
			return {
				code: -1,
				message: 'ID不能为空'
			}
		}

		const db = uniCloud.database()
		try {
			// Priority 1: Check guest_profiles (Current Logic)
			let result = await db.collection('guest_profiles')
				.where({
					_id: id
				})
				.get()

			let guest = null

			if (result.data && result.data.length > 0) {
				// Found in guest_profiles
				guest = result.data[0];

				// [NEW] 尝试获取关联用户的邀请二维码
				// 假设 uni-id-users.guest_id 关联了 guest_profiles._id
				try {
					const userRes = await db.collection('uni-id-users')
						.where({
							guest_id: id
						})
						.field({
							'invite_qrcode': true,
							'_id': true // Get user ID for associated_uid
						})
						.limit(1)
						.get()

					if (userRes.data && userRes.data.length > 0) {
						const user = userRes.data[0]
						// 如果有关联账号，返回 UID 和二维码
						guest.associated_uid = user._id
						if (user.invite_qrcode && user.invite_qrcode.url) {
							guest.invite_qrcode_url = user.invite_qrcode.url
						}
					}
				} catch (err) {
					console.error('Fetch associated user QR code error:', err)
				}

			} else {
				// Priority 2: Check uni-id-users (Support for normal user invite links)
				const userRes = await db.collection('uni-id-users')
					.doc(id)
					.field({
						nickname: true,
						avatar: true,
						role: true,
						bio: true,
						tags: true,
						guest_id: true,
						invite_qrcode: true
					})
					.get()

				if (userRes.data && userRes.data.length > 0) {
					const user = userRes.data[0]

					// If this user is actually bound to a guest profile, fetch that instead
					if (user.guest_id) {
						const realGuestRes = await db.collection('guest_profiles').doc(user.guest_id).get()
						if (realGuestRes.data && realGuestRes.data.length > 0) {
							guest = realGuestRes.data[0]
							guest.associated_uid = user._id
							if (user.invite_qrcode && user.invite_qrcode.url) {
								guest.invite_qrcode_url = user.invite_qrcode.url
							}
						}
					}

					// If still no guest (Regular User), construct a mock guest profile
					if (!guest) {
						guest = {
							_id: user._id, // virtual guest id = user id
							name: user.nickname || '用户',
							avatar: user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user._id,
							type: 'user', // New type
							bio: user.bio || '这位用户很懒，什么都没写',
							tags: user.tags || ['社区成员'],
							associated_uid: user._id,
							invite_qrcode_url: (user.invite_qrcode && user.invite_qrcode.url) ? user.invite_qrcode.url : ''
						}
					}
				}
			}

			if (!guest) {
				return {
					code: -1,
					message: '资料不存在'
				}
			}

			// 可以在这里扩展，比如获取嘉宾主理的项目/活动等
			// 获取嘉宾主理的项目
			try {
				const projects = await db.collection('products')
					.where({
						founders: id // assuming founders stores ID (could be guest_id or user_id)
					})
					.get()
				guest.projects = projects.data;
			} catch (err) {
				console.error('Fetch projects error:', err);
				guest.projects = [];
			}

			// 获取相关活动 (作为嘉宾参与的)
			try {
				const activitiesRes = await db.collection('activities')
					.where({
						speakers: id
					})
					.get()
				guest.speaker_activities = activitiesRes.data;
			} catch (err) {
				console.error('Fetch speaker activities error:', err);
				guest.speaker_activities = [];
			}

			return {
				code: 0,
				data: guest
			}
		} catch (e) {
			console.error('Guest Profile Query Error:', e);
			return {
				code: -1,
				message: '查询失败: ' + e.message
			}
		}
	},

	/**
	 * 云端初始化/重置产品数据 (解决客户端权限或异步关联问题)
	 */
	async cloudSeedProducts() {
		const db = uniCloud.database()
		const _ = db.command

		try {
			// --- 1. 确保专家存在 (自包含逻辑) ---
			let guests = []
			const guestCollection = db.collection('guest_profiles')

			// 定义我们需要用到的专家数据（硬编码在此，保证自给自足）
			const requiredExperts = [
				{
					name: "Alex Chen",
					title: "Founder & CEO",
					bio: "前 Adobe 产品经理，10年设计工具经验，深度参与了多个行业标杆产品的研发。",
					avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
					type: "expert",
					order: 120
				},
				{
					name: "Sarah Wu",
					title: "Co-Founder & CTO",
					bio: "清华姚班出身，前 Google Brain 研究员，在大规模神经网络模型优化领域有深厚造诣。",
					avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
					type: "expert",
					order: 115
				}
			]

			const founderIds = []
			const founderNames = []

			for (const expert of requiredExperts) {
				// 尝试查找
				let res = await guestCollection.where({ name: expert.name }).get()
				let expertId = null

				if (res.data && res.data.length > 0) {
					console.log(`Found existing expert: ${expert.name}`)
					expertId = res.data[0]._id
				} else {
					// 不存在则创建
					console.log(`Expert ${expert.name} not found, creating...`)
					const addRes = await guestCollection.add(expert)
					expertId = addRes.id || addRes.ids[0]
				}
				founderIds.push(expertId)
				founderNames.push(expert.name)
			}

			// --- 2. 准备产品数据 ---
			const seedProducts = [
				{
					name: "ChatGPT Plus",
					description: "OpenAI官方旗舰产品，最强大的对话AI",
					cover_image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200",
					tags: ["Software"],
					price: 20,
					rating: "4.9⭐",
					is_highlight: true,
					order: 100,
					introduction: "ChatGPT Plus 是基于 GPT-4 架构的高级订阅服务。",
					more_description: "作为目前的 AI 行业标杆，ChatGPT Plus 不仅在对话理解上更胜一筹，还支持多模态交互、DALL-E 3 绘图、以及强大的数据分析功能。",
					features: [
						{ title: "GPT-4 访问", icon: "🧠", description: "享受最先进的大模型服务，逻辑推理能力大幅提升。", style: "fb-purple", badge: "CORE" },
						{ title: "多模态交互", icon: "👁️", description: "支持识图、语音对话，交互更自然。", style: "fb-green" },
						{ title: "DALL-E 3", icon: "🎨", description: "内置专业级绘图工具，创意瞬间爆发。", style: "fb-purple" },
						{ title: "联网分析", icon: "🌐", description: "实时联网搜索，获取最新资讯和深入研究。", style: "fb-green", badge: "NEW" }
					],
					stats: [
						{ label: "活跃用户", value: "100M+", highlight: false },
						{ label: "平台评分", value: "4.9", highlight: true },
						{ label: "企业采纳率", value: "92%", highlight: false }
					],
					founders: founderIds, // 直接使用刚才确保存在的ID
					created_at: Date.now()
				},
				{
					name: "Midjourney",
					description: "顶级AI绘画工具，艺术创作者首选",
					cover_image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200",
					tags: ["Software"],
					price: 30,
					rating: "4.8⭐",
					is_highlight: true,
					order: 95,
					introduction: "Midjourney 是目前市场上最顶尖的 AI 艺术生成工具之一，以其高品质的图像输出和独特的艺术审美著称。",
					more_description: "通过简单的文字描述，Midjourney 就能为您生成令人惊叹的视觉艺术作品。它是设计师、插画师以及创意工作者的得力助手。",
					features: [
						{ title: "艺术级滤镜", icon: "🎨", description: "预设多种艺术风格，一键生成大师级作品。", style: "fb-purple", badge: "HOT" },
						{ title: "V6 模型", icon: "🚀", description: "基于最新 V6 版本，细节呈现更完美。", style: "fb-green" },
						{ title: "快速出图", icon: "⚡", description: "GPU 加速处理，数十秒内即可完成作品。", style: "fb-purple" }
					],
					stats: [
						{ label: "创作者数", value: "16M", highlight: false },
						{ label: "艺术评分", value: "4.8", highlight: true }
					],
					founders: founderIds,
					created_at: Date.now()
				},
				// Insert other products without specific founders for now to keep it simple, or add others logic
				{
					name: "Notion AI",
					description: "智能笔记助手，提升工作效率",
					cover_image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400",
					tags: ["Software", "Plugin"],
					price: 10,
					rating: "4.7⭐",
					is_highlight: false,
					order: 90,
					created_at: Date.now()
				},
				{
					name: "Copilot X",
					description: "GitHub AI编程助手，代码效率翻倍",
					cover_image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400",
					tags: ["Software", "Plugin"],
					price: 10,
					rating: "4.9⭐",
					is_highlight: false,
					order: 85,
					created_at: Date.now()
				},
				{
					name: "Runway Gen-2",
					description: "AI视频生成工具，创作者必备",
					cover_image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400",
					tags: ["Software"],
					price: 35,
					rating: "New",
					is_highlight: true,
					order: 80,
					created_at: Date.now()
				}
			]

			// --- 3. 执行删除与重置 ---
			await db.collection('products').where({ _id: _.exists(true) }).remove()
			const res = await db.collection('products').add(seedProducts)

			return {
				code: 0,
				message: '云端同步成功 (自动修复专家数据)',
				count: seedProducts.length,
				links: `已关联: ${founderNames.join(', ')}`
			}
		} catch (e) {
			console.error('Cloud Seed Error:', e)
			return {
				code: -1,
				message: '云端同步异常: ' + e.message
			}
		}
	},

	/**
	 * 云端初始化/重置课程数据
	 */
	async cloudSeedCourses() {
		const db = uniCloud.database()
		const _ = db.command

		const courses = [
			{
				title: "AI绘画从入门到精通",
				description: "Echo | 24节录播课",
				cover_style: "mj-grad",
				price_text: "会员免费",
				price_type: "free",
				price_value: 0,
				action_text: "学习",
				order: 100
			},
			{
				title: "Agent开发实战训练营",
				description: "Jack | 16节直播+实战",
				cover_style: "sd-grad",
				price_text: "200积分",
				price_type: "points",
				price_value: 200,
				action_text: "兑换",
				order: 95
			},
			{
				title: "Prompt工程师养成计划",
				description: "Linda | 12节录播+作业",
				cover_style: "gpt-grad",
				price_text: "¥299",
				price_type: "cash",
				price_value: 299,
				action_text: "购买",
				order: 90
			},
			{
				title: "AI产品设计方法论",
				description: "Sarah | 20节录播",
				cover_style: "notion-grad",
				price_text: "会员免费",
				price_type: "free",
				price_value: 0,
				action_text: "学习",
				order: 85
			}
		]

		try {
			// 清空并重新插入
			await db.collection('courses').where({ _id: _.exists(true) }).remove()
			const res = await db.collection('courses').add(courses)

			return {
				code: 0,
				message: '云端课程数据重置成功',
				count: courses.length
			}
		} catch (e) {
			console.error('Cloud Seed Courses Error:', e)
			return {
				code: -1,
				message: '云端同步异常: ' + e.message
			}
		}
	},

	/**
	 * [NEW] 生成嘉宾分享二维码 (兼容未入驻嘉宾)
	 * @param {Object} params
	 * @param {String} params.id - 嘉宾ID
	 */
	async generateShareQrcode({ id }) {
		if (!id) return { code: -1, message: 'ID不能为空' }

		const db = uniCloud.database()
		const guestCollection = db.collection('guest_profiles')

		// 1. Check existing
		const guestRes = await guestCollection.doc(id).get()
		if (guestRes.data.length === 0) return { code: -1, message: '嘉宾不存在' }
		const guest = guestRes.data[0]

		if (guest.share_qrcode && guest.share_qrcode.url) {
			return { code: 0, data: { qrcode_url: guest.share_qrcode.url } }
		}

		// 2. Generate
		try {
			const APPID = 'wx57bdd59a7a3a3e9f'
			const SECRET = 'de106a6f68e226e62d2271ed0b655b18'

			const tokenRes = await uniCloud.httpclient.request(
				`https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${APPID}&secret=${SECRET}`,
				{ method: 'GET', dataType: 'json' }
			)
			const accessToken = tokenRes.data.access_token

			// Scene: g=GuestID
			const scene = `g=${id}`

			const codeRes = await uniCloud.httpclient.request(
				`https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${accessToken}`,
				{
					method: 'POST',
					dataType: 'arraybuffer',
					headers: { 'Content-Type': 'application/json' },
					data: {
						scene: scene,
						page: 'pages/index/index',
						width: 430,
						check_path: false
					}
				}
			)

			// Upload
			const timestamp = Date.now()
			const fileName = `guest-qrcode/${id}-${timestamp}.png`
			const uploadRes = await uniCloud.uploadFile({
				cloudPath: fileName,
				fileContent: Buffer.from(codeRes.data)
			})

			// Save
			await guestCollection.doc(id).update({
				share_qrcode: {
					url: uploadRes.fileID,
					created_at: timestamp
				}
			})

			return { code: 0, data: { qrcode_url: uploadRes.fileID } }

		} catch (e) {
			console.error('Generate Share QR Error:', e)
			return { code: -1, message: '生成失败: ' + e.message }
		}
	}
}
