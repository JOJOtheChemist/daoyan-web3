/**
 * 数据库初始化 - 真人摄影测试数据
 */
const db = uniCloud.database();

export const activities = [
    {
        title: "2025 AI 创作者狂欢节",
        description: "年度最大规模AI创作者聚会，汇聚全球顶尖AI艺术家、开发者和创业者。",
        cover_image: "https://images.unsplash.com/photo-1540575467063-178a5093dfca?w=800",
        images: ["https://images.unsplash.com/photo-1540575467063-178a5093dfca?w=800"],
        start_date: new Date("2025-01-15T14:00:00").getTime(),
        end_date: new Date("2025-01-15T18:00:00").getTime(),
        location: { name: "中关村创业大街", address: "北京市海淀区中关村大街1号", latitude: 39.9847, longitude: 116.3071 },
        price: 0,
        currency: "CNY",
        tags: ["Hot", "Free", "Workshop"],
        status: 1,
        type: "offline"
    },
    {
        title: "AIGC 黑客松 48h",
        description: "48小时不间断编程马拉松，使用最新AI工具打造创新产品。",
        cover_image: "https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800",
        images: [],
        start_date: new Date("2025-02-20T09:00:00").getTime(),
        end_date: new Date("2025-02-22T18:00:00").getTime(),
        location: { name: "创新工场", address: "上海市浦东新区世纪大道88号", latitude: 31.2397, longitude: 121.4995 },
        price: 99,
        currency: "CNY",
        tags: ["Hackathon", "Hot"],
        status: 1,
        type: "offline"
    }
];

export const guest_profiles = [
    {
        name: "李天明",
        title: "AI 艺术家 & 导演",
        bio: "前谷歌AI研究员，深耕AIGC数字影像，作品被多个国际影展收录。",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        type: "guest",
        order: 100
    },
    {
        name: "苏雅琴",
        title: "独立开发者",
        bio: "GitHub Star 15k+，专注AI工具链开发，超级个体实践者。",
        avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop",
        type: "guest",
        order: 90
    },
    {
        name: "陈振华",
        title: "中关村创业导师",
        bio: "连续创业者，深耕硬科技领域20年，助力百余家企业完成天使轮融资。",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
        type: "guest",
        order: 85
    },
    {
        name: "Sarah Chen",
        title: "交互设计师",
        bio: "前Apple设计师，AI产品设计专家，曾主导多个百万级日活项目。",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop",
        type: "guest",
        order: 80
    },
    {
        name: "JOJO",
        title: "专家导师",
        bio: "全栈开发者+设计师，垂类AI智能体专家。",
        avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop",
        type: "mentor",
        order: 100
    },
    {
        name: "陈大春",
        title: "前端专家",
        bio: "前字节资深架构师，专注于高性能Web应用开发。",
        avatar: "https://images.unsplash.com/photo-1519085185750-740d1b567a1c?w=400&h=400&fit=crop",
        type: "mentor",
        order: 94
    },
    {
        name: "阿强",
        title: "资深导师",
        bio: "前阿里资深架构师，曾主导大规模AI基础设施建设。",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
        type: "mentor",
        order: 90
    },
    {
        name: "王小帅",
        title: "北京主理人",
        bio: "负责北京地区活动组织与社群运营。",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
        type: "core_team",
        order: 100
    },
    {
        name: "林静",
        title: "上海主理人",
        bio: "负责上海地区活动组织与社群运营。",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
        type: "core_team",
        order: 95
    }
];

export const partners = [
    { name: "OpenAI", logo: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=200&h=200&fit=crop", order: 100 },
    { name: "NVIDIA", logo: "https://images.unsplash.com/photo-1611095773163-97a30b1bc94e?w=200&h=200&fit=crop", order: 90 },
    { name: "Microsoft", logo: "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=200&h=200&fit=crop", order: 80 },
    { name: "Google", logo: "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=200&h=200&fit=crop", order: 70 },
    { name: "Meta", logo: "https://images.unsplash.com/photo-1633675254053-d96c7668c3b8?w=200&h=200&fit=crop", order: 60 },
    { name: "Apple", logo: "https://images.unsplash.com/photo-1611606063065-ee7946f0787a?w=200&h=200&fit=crop", order: 50 },
    { name: "Anthropic", logo: "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=200&h=200&fit=crop", order: 40 }
];

export const products = [
    {
        name: "ChatGPT Pro",
        description: "OpenAI官方最高权限账号，解锁所有AI能力。",
        cover_image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400",
        tags: ["AI 工具"],
        price: 199,
        rating: "4.9⭐",
        is_highlight: true,
        order: 100
    },
    {
        name: "Flux Pro 显卡转接",
        description: "专为本地大模型设计的算力加速器。",
        cover_image: "https://images.unsplash.com/photo-1591488121735-6548d172e257?w=400",
        tags: ["硬件"],
        price: 299,
        rating: "New",
        is_highlight: false,
        order: 90
    }
];

export const courses = [
    {
        title: "AI 绘画实战训练营",
        description: "从 Midjourney 到 Stable Diffusion 全流程。",
        cover_style: "mj-grad",
        price_text: "会员免费",
        price_type: "free",
        price_value: 0,
        action_text: "开始学习",
        order: 100
    }
];

export async function seedRealDatabase() {
    const results = [];
    try {
        const resActivities = await db.collection('activities').add(activities);
        results.push({ collection: 'activities', success: true, count: activities.length });

        const resGuests = await db.collection('guest_profiles').add(guest_profiles);
        results.push({ collection: 'guest_profiles', success: true, count: guest_profiles.length });

        const resProducts = await db.collection('products').add(products);
        results.push({ collection: 'products', success: true, count: products.length });

        const resCourses = await db.collection('courses').add(courses);
        results.push({ collection: 'courses', success: true, count: courses.length });

        const resPartners = await db.collection('partners').add(partners);
        results.push({ collection: 'partners', success: true, count: partners.length });

        return { success: true, results };
    } catch (e) {
        console.error('Seed Real Error:', e);
        return { success: false, error: e.message };
    }
}
