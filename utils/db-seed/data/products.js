/**
 * 产品数据
 */
export const products = [
    {
        name: "ChatGPT Plus",
        description: "OpenAI官方旗舰产品,最强大的对话AI",
        cover_image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200",
        tags: ["Software"],
        price: 20,
        rating: "4.9⭐",
        is_highlight: true,
        order: 100,
        introduction: "ChatGPT Plus 是基于 GPT-4 架构的高级订阅服务,为用户提供更快的响应速度和优先访问新功能的权限。",
        more_description: "作为目前的 AI 行业标杆,ChatGPT Plus 不仅在对话理解上更胜一筹,还支持多模态交互、DALL-E 3 绘图、以及强大的数据分析功能。",
        features: [
            { title: "GPT-4 访问", icon: "🧠", description: "享受最先进的大模型服务,逻辑推理能力大幅提升。", style: "fb-purple", badge: "CORE" },
            { title: "多模态交互", icon: "👁️", description: "支持识图、语音对话,交互更自然。", style: "fb-green" },
            { title: "DALL-E 3", icon: "🎨", description: "内置专业级绘图工具,创意瞬间爆发。", style: "fb-purple" },
            { title: "联网分析", icon: "🌐", description: "实时联网搜索,获取最新资讯和深入研究。", style: "fb-green", badge: "NEW" }
        ],
        stats: [
            { label: "活跃用户", value: "100M+", highlight: false },
            { label: "平台评分", value: "4.9", highlight: true },
            { label: "企业采纳率", value: "92%", highlight: false }
        ],
        links: [
            { icon: "🌐", label: "chat.openai.com", url: "https://chat.openai.com" },
            { icon: "📄", label: "使用指南", url: "#" }
        ]
    },
    {
        name: "Midjourney",
        description: "顶级AI绘画工具,艺术创作者首选",
        cover_image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200",
        tags: ["Software"],
        price: 30,
        rating: "4.8⭐",
        is_highlight: true,
        order: 95,
        introduction: "Midjourney 是目前市场上最顶尖的 AI 艺术生成工具之一,以其高品质的图像输出和独特的艺术审美著称。",
        more_description: "通过简单的文字描述,Midjourney 就能为您生成令人惊叹的视觉艺术作品。它是设计师、插画师以及创意工作者的得力助手。",
        features: [
            { title: "艺术级滤镜", icon: "🎨", description: "预设多种艺术风格,一键生成大师级作品。", style: "fb-purple", badge: "HOT" },
            { title: "V6 模型", icon: "🚀", description: "基于最新 V6 版本,细节呈现更完美。", style: "fb-green" },
            { title: "快速出图", icon: "⚡", description: "GPU 加速处理,数十秒内即可完成作品。", style: "fb-purple" }
        ],
        stats: [
            { label: "创作者数", value: "16M", highlight: false },
            { label: "艺术评分", value: "4.8", highlight: true }
        ],
        links: [
            { icon: "🔗", label: "midjourney.com", url: "https://midjourney.com" },
            { icon: "💬", label: "Discord 频道", url: "https://discord.gg/midjourney" }
        ]
    },
    {
        name: "Notion AI",
        description: "智能笔记助手,提升工作效率",
        cover_image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400",
        tags: ["Software", "Plugin"],
        price: 10,
        rating: "4.7⭐",
        is_highlight: false,
        order: 90
    },
    {
        name: "Copilot X",
        description: "GitHub AI编程助手,代码效率翻倍",
        cover_image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400",
        tags: ["Software", "Plugin"],
        price: 10,
        rating: "4.9⭐",
        is_highlight: false,
        order: 85
    },
    {
        name: "Runway Gen-2",
        description: "AI视频生成工具,创作者必备",
        cover_image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400",
        tags: ["Software"],
        price: 35,
        rating: "New",
        is_highlight: true,
        order: 80
    }
];
