/**
 * 活动数据
 */
export const activities = [
    {
        title: "2026 AI 创作者狂欢节",
        description: "年度最大规模AI创作者聚会,汇聚全球顶尖AI艺术家、开发者和创业者。探讨AIGC最新趋势,分享成功案例。现场将有多个神秘工作坊,带你深度体验 AI 创作的魅力。",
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
            { time: "17:00 - 18:30", content: "创作者圆桌:AI如何重塑工作流" },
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
        description: "48小时不间断编程马拉松,使用最新AI工具打造创新产品。丰厚奖金等你来拿!这里是极客的战场,是创新的孵化器。",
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
        description: "从零开始学习AI Agent开发,掌握LangChain、AutoGPT等主流框架。课程包含 4 节核心课与 2 次实战演练。",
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
            { time: "2-1", content: "实战:打造你的第一个自动化小助手", highlight: true }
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
        description: "资深AI艺术家分享Midjourney高级使用技巧,prompt工程实战演练。探索如何利用 MJ 生成高质量商业作品。",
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
            { time: "14:30 - 15:30", content: "案例分析:复杂场景生成秘籍", highlight: true },
            { time: "15:30 - 16:30", content: "现场实操:限时创作挑战", tag: "WORKSHOP" },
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
        description: "参观年度设计周,体验最新设计趋势和AI辅助设计工具。带队导师深度解析获奖作品背后的逻辑。",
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
        description: "探讨Web3与AI的结合点,NFT、DAO与AI的未来发展方向。汇聚两界顶尖专家,洞察科技交汇处的机遇。",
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
            { time: "14:00 - 15:30", content: "主题分享:去中心化算力网络" },
            { time: "15:30 - 16:00", content: "Tea Break", tag: "COFFEE" },
            { time: "16:00 - 17:30", content: "圆桌论坛:AI 代币化与自治社会", highlight: true },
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
