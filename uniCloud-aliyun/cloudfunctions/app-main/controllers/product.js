module.exports = {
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
     * 添加产品（用户主理项目提交）
     * @param {Object} productData - 产品数据
     */
    async addProduct(productData) {
        const db = uniCloud.database()
        const { authenticate } = require('auth-utils')

        // 验证用户身份 (使用项目自定义的 auth-utils)
        const auth = authenticate(this)
        if (!auth) {
            return {
                code: 401,
                message: '未登录，请先登录'
            }
        }

        try {
            const uid = auth.uid

            // 验证必填字段 (logo_image为可选)
            const requiredFields = ['name', 'introduction', 'description', 'tags', 'cover_image']
            for (const field of requiredFields) {
                if (!productData[field] ||
                    (Array.isArray(productData[field]) && productData[field].length === 0) ||
                    (typeof productData[field] === 'string' && productData[field].trim() === '')) {
                    return {
                        code: -1,
                        message: `缺少必填字段: ${field}`
                    }
                }
            }

            // 构建产品数据
            const product = {
                ...productData,
                creator_id: uid,  // 关联创建者
                status: 0,  // 0: 待审核, 1: 已通过, 2: 已拒绝
                created_at: Date.now(),
                updated_at: Date.now()
            }

            // 添加到数据库
            const result = await db.collection('products').add(product)

            return {
                code: 0,
                message: '提交成功，等待审核',
                data: {
                    id: result.id
                }
            }
        } catch (error) {
            console.error('添加产品失败:', error)
            return {
                code: -1,
                message: error.message || '提交失败，请稍后重试'
            }
        }
    },

    /**
     * 审核产品（管理员功能）
     * @param {String} productId - 产品ID
     * @param {Number} status - 审核状态 (1=通过, 2=拒绝)
     */
    async auditProduct({ productId, status }) {
        const db = uniCloud.database()

        if (!productId) {
            return {
                code: -1,
                message: '产品ID不能为空'
            }
        }

        if (![1, 2].includes(status)) {
            return {
                code: -1,
                message: '无效的审核状态'
            }
        }

        try {
            // 直接使用 JQL 更新，绕过客户端权限限制
            await db.collection('products').doc(productId).update({
                status: status,
                audit_at: Date.now()
            })

            return {
                code: 0,
                message: status === 1 ? '审核通过' : '已拒绝'
            }
        } catch (error) {
            console.error('审核产品失败:', error)
            return {
                code: -1,
                message: error.message || '审核失败'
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
    }
}
