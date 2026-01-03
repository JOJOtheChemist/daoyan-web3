import { officialActivities } from '../static/activity-temp/official_activities.js';
import guestAvatarMapping from './db-seed/data/guest-avatar-mapping.json';
import guestProfilesFull from './db-seed/data/guest-profiles-full.json';
import { dynamics as dynamicsData } from './db-seed/data/dynamics.js';

/**
 * 数据库初始化测试数据工具
 */
const db = uniCloud.database();

export const activities = [
    {
        title: "2026 AI 创作者狂欢节",
        description: "年度最大规模AI创作者聚会，汇聚全球顶尖AI艺术家、开发者和创业者。探讨AIGC最新趋势，分享成功案例。现场将有多个神秘工作坊，带你深度体验 AI 创作的魅力。",
        cover_image: "https://images.unsplash.com/photo-1540575467063-178a5093dfca?w=800",
        images: [
            "https://images.unsplash.com/photo-1540575467063-178a5093dfca?w=800",
            "https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800"
        ],
        start_date: new Date("2026-01-15T14:00:00").getTime(),
        end_date: new Date("2026-01-15T22:00:00").getTime(),
        location: {
            name: "中关村创业大街",
            address: "北京市海淀区中关村大街1号",
            latitude: 39.9847,
            longitude: 116.3071
        },
        price: 0,
        currency: "CNY",
        tags: ["Hot", "Free", "Workshop"],
        status: 1,
        type: "offline",
        agenda: [
            { time: "14:00 - 15:00", content: "签到入场 & AI艺术展导览" },
            { time: "15:00 - 17:00", content: "AIGC 行业领袖高峰论坛", highlight: true },
            { time: "17:00 - 18:30", content: "创作者圆桌：AI如何重塑工作流" },
            { time: "18:30 - 20:00", content: "自助晚宴 & 极客社交", tag: "DINNER" },
            { time: "20:00 - 22:00", content: "AI 音乐 After Party", tag: "PARTY", highlight: true }
        ],
        registration_stats: {
            current: 156,
            total: 200,
            ratios: [
                { label: "AI 开发者", value: 45, color: "#CCFF00" },
                { label: "投资人", value: 30, color: "#3A41C6" },
                { label: "产品经理", value: 15, color: "#FF4D4D" },
                { label: "其他", value: 10, color: "#999999" }
            ]
        }
    },
    {
        title: "AIGC 黑客松 48小时挑战",
        description: "48小时不间断编程马拉松，使用最新AI工具打造创新产品。丰厚奖金等你来拿！这里是极客的战场，是创新的孵化器。",
        cover_image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800",
        images: [],
        start_date: new Date("2026-02-20T09:00:00").getTime(),
        end_date: new Date("2026-02-22T18:00:00").getTime(),
        location: {
            name: "创新工场",
            address: "上海市浦东新区世纪大道88号",
            latitude: 31.2397,
            longitude: 121.4995
        },
        price: 99,
        currency: "CNY",
        tags: ["Hackathon", "Hot"],
        status: 1,
        type: "offline",
        agenda: [
            { time: "Day 1 09:00", content: "开幕式 & 组队环节" },
            { time: "Day 1 12:00", content: "正式开赛 - Start Coding!", highlight: true },
            { time: "Day 2 14:00", content: "技术导师 1v1 指导" },
            { time: "Day 3 14:00", content: "项目展示 & Demo Day", highlight: true },
            { time: "Day 3 17:00", content: "颁奖典礼" }
        ],
        registration_stats: {
            current: 45,
            total: 60,
            ratios: [
                { label: "后端开发", value: 50, color: "#CCFF00" },
                { label: "算法工程", value: 30, color: "#3A41C6" },
                { label: "UI/UX", value: 20, color: "#FF4D4D" }
            ]
        }
    },
    {
        title: "Agent 开发入门训练营",
        description: "从零开始学习AI Agent开发，掌握LangChain、AutoGPT等主流框架。课程包含 4 节核心课与 2 次实战演练。",
        cover_image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
        images: [],
        start_date: new Date("2026-01-25T19:00:00").getTime(),
        end_date: new Date("2026-01-25T21:00:00").getTime(),
        location: {
            name: "线上直播",
            address: "腾讯会议",
            latitude: 0,
            longitude: 0
        },
        price: 199,
        currency: "CNY",
        tags: ["Online", "Workshop"],
        status: 1,
        type: "online",
        agenda: [
            { time: "1-1", content: "Agent 基础概念与 LLM 交互" },
            { time: "1-2", content: "LangChain 核心组件起步" },
            { time: "2-1", content: "实战：打造你的第一个自动化小助手", highlight: true }
        ],
        registration_stats: {
            current: 280,
            total: 500,
            ratios: [
                { label: "学生", value: 40, color: "#CCFF00" },
                { label: "转型开发者", value: 40, color: "#3A41C6" },
                { label: "爱好者", value: 20, color: "#999999" }
            ]
        }
    },
    {
        title: "Midjourney 进阶技巧分享会",
        description: "资深AI艺术家分享Midjourney高级使用技巧，prompt工程实战演练。探索如何利用 MJ 生成高质量商业作品。",
        cover_image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800",
        images: [],
        start_date: new Date("2026-02-10T14:00:00").getTime(),
        end_date: new Date("2026-02-10T17:00:00").getTime(),
        location: {
            name: "深圳湾创业广场",
            address: "深圳市南山区科技园",
            latitude: 22.5333,
            longitude: 113.9333
        },
        price: 0,
        currency: "CNY",
        tags: ["Free", "Salon"],
        status: 1,
        type: "offline",
        agenda: [
            { time: "14:00 - 14:30", content: "MJ 提示词基础回顾" },
            { time: "14:30 - 15:30", content: "案例分析：复杂场景生成秘籍", highlight: true },
            { time: "15:30 - 16:30", content: "现场实操：限时创作挑战", tag: "WORKSHOP" },
            { time: "16:30 - 17:00", content: "作品评选与分享" }
        ],
        registration_stats: {
            current: 82,
            total: 100,
            ratios: [
                { label: "设计师", value: 60, color: "#CCFF00" },
                { label: "插画师", value: 30, color: "#3A41C6" },
                { label: "其他", value: 10, color: "#999999" }
            ]
        }
    },
    {
        title: "Design Week 设计周游览",
        description: "参观年度设计周，体验最新设计趋势和AI辅助设计工具。带队导师深度解析获奖作品背后的逻辑。",
        cover_image: "https://images.unsplash.com/photo-1505373877841-8d43a716668d?w=800",
        images: [],
        start_date: new Date("2026-03-05T10:00:00").getTime(),
        end_date: new Date("2026-03-05T16:00:00").getTime(),
        location: {
            name: "751D·PARK",
            address: "北京市朝阳区酒仙桥路",
            latitude: 39.9847,
            longitude: 116.5004
        },
        price: 50,
        currency: "POINTS",
        tags: ["Hot"],
        status: 1,
        type: "offline",
        agenda: [
            { time: "10:00 - 10:30", content: "集合 & 活动概览" },
            { time: "10:30 - 12:30", content: "工业设计展区深度导览" },
            { time: "12:30 - 13:30", content: "设计师午餐交流会", tag: "LUNCH" },
            { time: "13:30 - 15:30", content: "AI & 建筑专题特展游览", highlight: true },
            { time: "15:30 - 16:00", content: "自由活动 & 合影" }
        ],
        registration_stats: {
            current: 38,
            total: 50,
            ratios: [
                { label: "独立设计师", value: 45, color: "#CCFF00" },
                { label: "学生", value: 35, color: "#3A41C6" },
                { label: "媒体人", value: 20, color: "#FF4D4D" }
            ]
        }
    },
    {
        title: "Web3 x AI 融合论坛",
        description: "探讨Web3与AI的结合点，NFT、DAO与AI的未来发展方向。汇聚两界顶尖专家，洞察科技交汇处的机遇。",
        cover_image: "https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800",
        images: [],
        start_date: new Date("2026-02-28T13:00:00").getTime(),
        end_date: new Date("2026-02-28T18:00:00").getTime(),
        location: {
            name: "香港数码港",
            address: "香港钢线湾",
            latitude: 22.2644,
            longitude: 114.1286
        },
        price: 299,
        currency: "CNY",
        tags: ["Salon"],
        status: 1,
        type: "offline",
        agenda: [
            { time: "13:00 - 14:00", content: "Web3 基础设施在 AI 领域的应用" },
            { time: "14:00 - 15:30", content: "主题分享：去中心化算力网络" },
            { time: "15:30 - 16:00", content: "Tea Break", tag: "COFFEE" },
            { time: "16:00 - 17:30", content: "圆桌论坛：AI 代币化与自治社会", highlight: true },
            { time: "17:30 - 18:00", content: "闭幕式 & 资源对接" }
        ],
        registration_stats: {
            current: 112,
            total: 150,
            ratios: [
                { label: "Web3 创业者", value: 40, color: "#CCFF00" },
                { label: "硬科技投资人", value: 35, color: "#3A41C6" },
                { label: "研究员", value: 25, color: "#999999" }
            ]
        }
    }
];

export const guest_profiles = [
    {
        name: "李天明",
        title: "AI 艺术家 & 导演",
        bio: "前谷歌AI研究员，深耕AIGC数字影像",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        type: "expert",
        order: 100
    },
    {
        name: "苏雅琴",
        title: "独立开发者",
        bio: "GitHub Star 15k+，专注AI工具链开发",
        avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop",
        type: "expert",
        order: 95
    },
    {
        name: "陈振华",
        title: "中关村创业导师",
        bio: "连续创业者，深耕硬科技领域20年",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
        type: "expert",
        order: 90
    },
    {
        name: "Sarah Chen",
        title: "交互设计师",
        bio: "前Apple设计师，AI产品设计专家",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop",
        type: "expert",
        order: 85
    },
    {
        name: "JOJO",
        title: "全栈专家",
        bio: "全栈开发者+设计师，垂类AI智能体专家",
        avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop",
        type: "expert",
        order: 80
    },
    {
        name: "阿强",
        title: "架构师",
        bio: "前阿里资深架构师，曾主导大规模AI基础设施建设",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
        type: "expert",
        order: 75
    },
    {
        name: "林静",
        title: "运营专家",
        bio: "负责上海地区活动组织与社群运营",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
        type: "expert",
        order: 70
    },
    {
        name: "王小帅",
        title: "技术博主",
        bio: "技术社区活跃贡献者，专注于AI应用落地",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
        type: "expert",
        order: 65
    },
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
];

export const partners = [
    { name: "九块积木", logo: "/static/logos/jiukuaijimu.png", order: 100 },
    { name: "车库咖啡", logo: "/static/logos/cheku.png", order: 90 },
    { name: "索亚普", logo: "/static/logos/suoyapu.png", order: 80 },
    { name: "易佰众创", logo: "/static/logos/yibai.png", order: 70 },
    { name: "金砖传媒", logo: "/static/logos/jinzhuan.png", order: 60 },
    { name: "中关村创业大街", logo: "/static/logos/zgc.png", order: 50 },
    { name: "由外", logo: "/static/logos/youwai.png", order: 45 },
];

export const products = [
    {
        name: "ChatGPT Plus",
        description: "OpenAI官方旗舰产品，最强大的对话AI",
        cover_image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200",
        tags: ["Software"],
        price: 20,
        rating: "4.9⭐",
        is_highlight: true,
        order: 100,
        introduction: "ChatGPT Plus 是基于 GPT-4 架构的高级订阅服务，为用户提供更快的响应速度和优先访问新功能的权限。",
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
        links: [
            { icon: "🌐", label: "chat.openai.com", url: "https://chat.openai.com" },
            { icon: "📄", label: "使用指南", url: "#" }
        ]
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
        links: [
            { icon: "🔗", label: "midjourney.com", url: "https://midjourney.com" },
            { icon: "💬", label: "Discord 频道", url: "https://discord.gg/midjourney" }
        ]
    },
    {
        name: "Notion AI",
        description: "智能笔记助手，提升工作效率",
        cover_image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400",
        tags: ["Software", "Plugin"],
        price: 10,
        rating: "4.7⭐",
        is_highlight: false,
        order: 90
    },
    {
        name: "Copilot X",
        description: "GitHub AI编程助手，代码效率翻倍",
        cover_image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400",
        tags: ["Software", "Plugin"],
        price: 10,
        rating: "4.9⭐",
        is_highlight: false,
        order: 85
    },
    {
        name: "Runway Gen-2",
        description: "AI视频生成工具，创作者必备",
        cover_image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400",
        tags: ["Software"],
        price: 35,
        rating: "New",
        is_highlight: true,
        order: 80
    }
];

export const courses = [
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
];

/**
 * 插入所有测试数据
 */
export async function seedDatabase() {
    const results = [];
    try {
        // 1. 嘉宾 (优先插入以获取ID)
        const resGuests = await db.collection('guest_profiles').add(guest_profiles);
        const guestIds = resGuests.result.ids;
        results.push({ collection: 'guest_profiles', success: true, count: guest_profiles.length });

        // 将嘉宾ID分配给活动 (示例：前三个活动分配不同的嘉宾)
        if (activities[0]) activities[0].speakers = [guestIds[0], guestIds[1], guestIds[2]];
        if (activities[1]) activities[1].speakers = [guestIds[3], guestIds[4]];
        if (activities[2]) activities[2].speakers = [guestIds[5], guestIds[6], guestIds[7]];

        // 2. 活动
        const resActivities = await db.collection('activities').add(activities);
        results.push({ collection: 'activities', success: true, count: activities.length });

        // 3. 产品
        const resProducts = await db.collection('products').add(products);
        results.push({ collection: 'products', success: true, count: products.length });

        // 4. 课程
        const resCourses = await db.collection('courses').add(courses);
        results.push({ collection: 'courses', success: true, count: courses.length });

        // 5. 合作伙伴
        const resPartners = await db.collection('partners').add(partners);
        results.push({ collection: 'partners', success: true, count: partners.length });

        // 6. 动态 (关联刚刚插入的嘉宾和活动)
        await db.collection('dynamics').where('_id != ""').remove();

        // 获取刚刚插入的活动 ID
        const actRes = await db.collection('activities').get();
        const insertedActs = actRes.result.data;

        const dynamicsToInsert = [];
        for (const item of dynamicsData) {
            const guestIndex = guest_profiles.findIndex(g => g.name === item.guest_name);
            if (guestIndex !== -1) {
                const doc = {
                    content: item.content,
                    images: item.images,
                    guest_id: guestIds[guestIndex],
                    likes: item.likes || 0
                };

                // 关联活动 (如果有 linked_event_name)
                if (item.linked_event_name) {
                    const activity = insertedActs.find(a => a.title === item.linked_event_name);
                    if (activity) doc.linked_event_id = activity._id;
                }

                dynamicsToInsert.push(doc);
            }
        }
        if (dynamicsToInsert.length > 0) {
            await db.collection('dynamics').add(dynamicsToInsert);
            results.push({ collection: 'dynamics', success: true, count: dynamicsToInsert.length });
        }

        return { success: true, results };
    } catch (e) {
        console.error('Seed Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 专门更新合作伙伴 Logo
 */
export async function updatePartners() {
    try {
        // 先清空原有的合作伙伴数据
        // 注意：这里使用 delete() 而不是 remove() 因为是在客户端 JQL 模式下
        await db.collection('partners').where('_id != ""').remove();

        // 重新插入
        const res = await db.collection('partners').add(partners);
        return {
            success: true,
            count: partners.length
        };
    } catch (e) {
        console.error('Update Partners Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 专门更新专家/嘉宾信息
 */
export async function updateExperts() {
    try {
        // 先清空原有的专家信息
        await db.collection('guest_profiles').where('_id != ""').remove();

        // 重新插入
        const res = await db.collection('guest_profiles').add(guest_profiles);
        return {
            success: true,
            count: guest_profiles.length
        };
    } catch (e) {
        console.error('Update Experts Error:', e);
        return { success: false, error: e.message };
    }
}
/**
 * 专门更新活动数据 (包含嘉宾关联)
 */
export async function updateActivities() {
    try {
        // 1. 获取现有嘉宾，如果没有则先初始化嘉宾
        let res = await db.collection('guest_profiles').limit(10).get();
        let guests = res.result.data;

        if (!guests || guests.length === 0) {
            console.log('检测到嘉宾库为空，正在自动初始化嘉宾数据...');
            await db.collection('guest_profiles').add(guest_profiles);
            res = await db.collection('guest_profiles').limit(10).get();
            guests = res.result.data;
        }

        const guestIds = guests.map(g => g._id);

        if (guestIds.length > 0) {
            // 将 Alex Chen (index=8 in seed) 和 Sarah Wu (index=9 in seed) 
            // 绑定到前两个活动，作为"即将参加"的测试

            // 找到 Alex 和 Sarah 的 ID
            const alex = guests.find(g => g.name === 'Alex Chen');
            const sarah = guests.find(g => g.name === 'Sarah Wu');
            const alexId = alex ? alex._id : guestIds[guestIds.length - 2];
            const sarahId = sarah ? sarah._id : guestIds[guestIds.length - 1];

            // 循环遍历活动和专家，确保覆盖
            activities.forEach((activity, index) => {
                // 默认随机分配
                const count = Math.floor(Math.random() * 3) + 1;
                const activitySpeakers = [];
                for (let i = 0; i < count; i++) {
                    const guestIndex = (index + i * 2) % guestIds.length;
                    activitySpeakers.push(guestIds[guestIndex]);
                }

                // 强制分配 Alex 到前两个活动 (2026年，未来)
                if (index < 2 && alexId) {
                    if (!activitySpeakers.includes(alexId)) activitySpeakers.push(alexId);
                }
                // 强制分配 Sarah 到第2、3个活动
                if (index >= 1 && index <= 2 && sarahId) {
                    if (!activitySpeakers.includes(sarahId)) activitySpeakers.push(sarahId);
                }

                activity.speakers = activitySpeakers;
            });
        }

        // 2. 清空并重新插入活动
        await db.collection('activities').where('_id != ""').remove();
        const addRes = await db.collection('activities').add(activities);

        return {
            success: true,
            total_guests: guests.length,
            total_activities: activities.length
        };
    } catch (e) {
        console.error('Update Activities Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 专门更新产品数据 (包含创始人关联)
 */
export async function updateProducts() {
    try {
        console.log('开始关联并更新产品数据...');

        // 1. 确保专家信息存在
        let res = await db.collection('guest_profiles').limit(100).get();
        let guests = res.result.data;

        if (!guests || guests.length === 0) {
            console.log('专家库为空，强制初始化专家数据...');
            await db.collection('guest_profiles').add(guest_profiles);
            res = await db.collection('guest_profiles').limit(100).get();
            guests = res.result.data;
        }

        const alex = guests.find(g => g.name === 'Alex Chen');
        const sarah = guests.find(g => g.name === 'Sarah Wu');

        let linkInfo = '未能匹配专家';
        if (alex && sarah) {
            linkInfo = `成功匹配: Alex(${alex._id}), Sarah(${sarah._id})`;
            // 给特定的产品分配创始人 (通过名字匹配更安全)
            const chatGPT = products.find(p => p.name === 'ChatGPT Plus');
            const mj = products.find(p => p.name === 'Midjourney');

            if (chatGPT) chatGPT.founders = [alex._id, sarah._id];
            if (mj) mj.founders = [alex._id, sarah._id];
            console.log('产品创始人关联成功');
        } else {
            console.error('专家匹配失败:', { hasAlex: !!alex, hasSarah: !!sarah });
        }

        // 2. 清空并重新插入产品
        await db.collection('products').where('_id != ""').remove();

        // 注意：这里需要深拷贝一份 products，防止多次运行时的内存污染
        const productsToInsert = JSON.parse(JSON.stringify(products));
        await db.collection('products').add(productsToInsert);

        return {
            success: true,
            count: productsToInsert.length,
            linkInfo: linkInfo
        };
    } catch (e) {
        console.error('Update Products Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 专门更新课程数据
 */
export async function updateCourses() {
    try {
        // 先清空原有的课程数据
        await db.collection('courses').where('_id != ""').remove();

        // 重新插入
        // Use JSON.parse(JSON.stringify(courses)) to avoid reference issues if reused
        const coursesToInsert = JSON.parse(JSON.stringify(courses));
        const res = await db.collection('courses').add(coursesToInsert);
        return {
            success: true,
            count: coursesToInsert.length
        };
    } catch (e) {
        console.error('Update Courses Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 增量同步嘉宾身份标签
 */
export async function syncOfficialGuests(onProgress) {
    try {
        console.log('开始增量同步嘉宾身份标签...');

        // 1. 提取所有唯一的嘉宾
        const guestMap = new Map();
        officialActivities.forEach(act => {
            if (act.raw_guests) {
                act.raw_guests.forEach(g => {
                    if (g.name && !guestMap.has(g.name)) {
                        guestMap.set(g.name, {
                            name: g.name,
                            title: g.title,
                            identities: g.identities || []
                        });
                    }
                });
            }
        });

        const newGuests = Array.from(guestMap.values());
        let updatedCount = 0;
        const updatedNames = [];
        const addedNames = [];

        // 2. 遍历并更新或插入
        for (const guest of newGuests) {
            if (onProgress) onProgress(`正在处理: ${guest.name}...`);
            const existing = await db.collection('guest_profiles')
                .where({ name: guest.name })
                .get();

            if (existing.result.data.length > 0) {
                // 更新已存在的嘉宾
                const guestId = existing.result.data[0]._id;
                await db.collection('guest_profiles').doc(guestId).update({
                    identities: guest.identities,
                    // 不强制更新 title，防止覆盖手动修改的好看的头衔
                    // title: guest.title 
                });
                updatedCount++;
                updatedNames.push(guest.name);
            } else {
                // 插入新嘉宾
                await db.collection('guest_profiles').add({
                    ...guest,
                    type: 'expert',
                    order: 50,
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(guest.name)}`,
                    bio: guest.title // 默认用 title 做 bio
                });
                updatedCount++;
                addedNames.push(guest.name);
            }
        }

        return {
            success: true,
            count: updatedCount,
            updatedGuests: updatedNames,
            addedGuests: addedNames
        };
    } catch (e) {
        console.error('Sync Guest Identities Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 模拟生成报名数据
 */
export async function seedRegistrations() {
    try {
        console.log('开始模拟生成报名数据...');

        // 1. 先清空原有的报名信息
        await db.collection('registrations').where({ _id: db.command.exists(true) }).remove();

        // 2. 获取所有活动
        const actRes = await db.collection('activities').get();
        const activities = actRes.data;

        const identities = ['投资人', '创业者', '行业专家', '运营者', '开发者', '自媒体', '设计师'];
        let totalCount = 0;

        for (const act of activities) {
            // 为每个活动随机生成 30-80 条报名记录
            const regCount = Math.floor(Math.random() * 50) + 30;
            const registrations = [];

            for (let i = 0; i < regCount; i++) {
                registrations.push({
                    activity_id: act._id,
                    user_id: 'mock_user_' + Math.random().toString(36).substr(2, 9),
                    identity: identities[Math.floor(Math.random() * identities.length)],
                    status: 1
                });
            }

            if (registrations.length > 0) {
                await db.collection('registrations').add(registrations);
                totalCount += registrations.length;
            }
        }

        return {
            success: true,
            count: totalCount
        };
    } catch (e) {
        console.error('Seed Registrations Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 更新嘉宾头像地址
 * 根据 guest-avatar-mapping.json 更新数据库中的头像 URL
 */
export async function updateGuestAvatars(onProgress) {
    try {
        console.log('开始更新嘉宾头像地址...');
        const mapping = guestAvatarMapping;
        const guestNames = Object.keys(mapping);
        let updatedCount = 0;
        const updatedNames = [];

        for (const name of guestNames) {
            if (onProgress) onProgress(`正在更新 ${name} 的头像...`);

            const avatarUrl = mapping[name];

            // 查找嘉宾
            const res = await db.collection('guest_profiles')
                .where({ name: name })
                .get();

            if (res.result.data.length > 0) {
                const guestId = res.result.data[0]._id;
                await db.collection('guest_profiles').doc(guestId).update({
                    avatar: avatarUrl
                });
                updatedCount++;
                updatedNames.push(name);
            }
        }

        return {
            success: true,
            count: updatedCount,
            updatedNames: updatedNames
        };
    } catch (e) {
        console.error('Update Guest Avatars Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 强制从全量档案表同步嘉宾信息
 * 确保 guest-profiles-full.json 中的所有人都在数据库中有档案，并且信息是最新的
 */
export async function syncMappingGuests(onProgress) {
    try {
        console.log('开始从全量档案表同步嘉宾...');
        const profiles = guestProfilesFull;
        let addedCount = 0;
        let updatedCount = 0;
        const addedNames = [];

        for (const profile of profiles) {
            if (onProgress) onProgress(`正在同步: ${profile.name}...`);

            // 查找嘉宾
            const res = await db.collection('guest_profiles')
                .where({ name: profile.name })
                .get();

            if (res.result.data.length === 0) {
                // 不存在则创建
                await db.collection('guest_profiles').add({
                    ...profile,
                    type: 'expert',
                    order: 99,
                    bio: profile.title // 默认 bio 同 title
                });
                addedCount++;
                addedNames.push(profile.name);
            } else {
                // 已存在则选择性更新
                const guest = res.result.data[0];
                const guestId = guest._id;

                const updateData = {};

                // 1. 头像：始终尝试更新（如果是空或者我们有更好的）
                if (!guest.avatar || (profile.avatar && guest.avatar !== profile.avatar)) {
                    updateData.avatar = profile.avatar;
                }

                // 2. 身份：如果原来的没标签，或者我们的标签更丰富，就更新
                const isDefaultIdentity = !guest.identities ||
                    guest.identities.length === 0 ||
                    guest.identities.every(id => id === '嘉宾' || id === 'guest');

                if (isDefaultIdentity || (profile.identities && profile.identities.length > (guest.identities || []).length)) {
                    updateData.identities = profile.identities;
                }

                // 3. 头衔和简介：如果现有的比我们的短（很有可能是被截断了），或者现有的只是默认值，就更新
                const currentTitle = guest.title || '';
                const newTitle = profile.title || '';
                if (currentTitle === '中关村创坛嘉宾' || currentTitle === 'guest' || (newTitle.length > currentTitle.length && newTitle.includes(currentTitle.substring(0, 10)))) {
                    updateData.title = newTitle;
                    if (!guest.bio || guest.bio === '该嘉宾暂无详细介绍' || (guest.bio && guest.bio.length < newTitle.length)) {
                        updateData.bio = newTitle;
                    }
                }

                // 4. 纠正错误的 type 类型（有些地方误传了 Array）
                if (Array.isArray(guest.type)) {
                    updateData.type = guest.type[0] || 'expert';
                }

                if (Object.keys(updateData).length > 0) {
                    await db.collection('guest_profiles').doc(guestId).update(updateData);
                    updatedCount++;
                }
            }
        }

        return {
            success: true,
            addedCount,
            updatedCount,
            addedNames
        };
    } catch (e) {
        console.error('Sync Mapping Guests Error:', e);
        return { success: false, error: e.message };
    }
}

/**
 * 专门模拟生成动态数据
 */
export async function seedDynamics(onProgress) {
    try {
        console.log('开始同步动态数据...');
        if (onProgress) onProgress('正在获取现有嘉宾资料...');

        // 1. 获取所有嘉宾以匹配 ID
        const guestRes = await db.collection('guest_profiles').limit(500).get();
        const guests = guestRes.result.data;

        if (!guests || guests.length === 0) {
            throw new Error('嘉宾库为空，请先同步嘉宾');
        }

        // 2. 清空原有的动态
        if (onProgress) onProgress('正在获取活动列表进行关联...');
        const actRes = await db.collection('activities').get();
        const activities = actRes.result.data;

        if (onProgress) onProgress('正在清空旧动态...');
        await db.collection('dynamics').where('_id != ""').remove();

        const toInsert = [];
        for (const item of dynamicsData) {
            const guest = guests.find(g => g.name === item.guest_name);
            if (guest) {
                const doc = {
                    content: item.content,
                    images: item.images,
                    guest_id: guest._id,
                    likes: item.likes || 0
                };

                // 关联活动
                if (item.linked_event_name) {
                    const activity = activities.find(a => a.title === item.linked_event_name);
                    if (activity) doc.linked_event_id = activity._id;
                }

                toInsert.push(doc);
            } else {
                console.warn(`未找到名为 ${item.guest_name} 的嘉宾，跳过此条动态`);
            }
        }

        if (toInsert.length > 0) {
            if (onProgress) onProgress(`正在插入 ${toInsert.length} 条动态...`);
            await db.collection('dynamics').add(toInsert);
        }

        return {
            success: true,
            count: toInsert.length
        };
    } catch (e) {
        console.error('Seed Dynamics Error:', e);
        return { success: false, error: e.message };
    }
}
