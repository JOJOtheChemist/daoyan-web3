// Profile mock data constants
// 个人资料页面的模拟数据

export const DEFAULT_CONTACTS = [
    { icon: '📧', label: 'contact@zgc.ai' },
    { icon: '🌐', label: '个人主页' }
]

export const DEFAULT_VIPINFO = {
    type: 'PRO 会员',
    expireDate: '2024.12.31',
    renewTag: '早鸟 8 折'
}

export const DEFAULT_WALLET = {
    points: '3,420',
    earnings: '840'
}

export const DEFAULT_TABS = [
    { label: '动态', badge: 0 },
    { label: '待办', badge: 3 },
    { label: '我的评价', badge: 0 }
]

export const MOCK_UPCOMING_TICKETS = [
    {
        tag: 'WORKSHOP',
        tagBg: '#E0C3FC',
        tagColor: '#6C5DD3',
        title: 'AI 艺术创作实战营',
        time: '明日 14:00',
        location: '上海 · M50 创意园 · Lab 3',
        ticketId: '#897-A'
    },
    {
        tag: 'CONFERENCE',
        tagBg: '#FEF3C7',
        tagColor: '#B45309',
        title: 'Web3 开发者大会 2024',
        time: '本周五 10:00',
        location: '北京 · 国家会议中心 · Hall A',
        ticketId: '#756-B'
    },
    {
        tag: 'MEETUP',
        tagBg: '#D1FAE5',
        tagColor: '#059669',
        title: '创业者之夜',
        time: '下周一 19:00',
        location: '深圳 · 科技园 · 创新空间',
        ticketId: '#623-C'
    }
]

export const MOCK_PROGRESS_DATA = {
    label: '下一张免票进度',
    current: 800,
    total: 1000,
    remaining: 1,
    code: '8X92K'
}

export const MOCK_HISTORY_LIST = [
    {
        day: '15',
        month: 'Nov',
        tag: '社交',
        title: '未来派对 Night',
        location: '上海 · 外滩艺术中心',
        reviewed: false
    },
    {
        day: '20',
        month: 'Oct',
        tag: '线下',
        title: 'Web3 共建大会',
        location: '北京 · 国家会议中心',
        reviewed: true
    },
    {
        day: '05',
        month: 'Oct',
        tag: '技术',
        title: 'AI 开发者沙龙',
        location: '深圳 · 科技园',
        reviewed: true
    }
]

export const MOCK_LEARNING_DATA = {
    icon: '🎓',
    title: '未来品牌视觉实战课',
    level: '进阶',
    progress: 75
}

export const MOCK_REQUEST_LIST = [
    {
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Investor1',
        name: '王合伙 · 红杉资本',
        role: '投资总监 · 关注 AI/Web3',
        time: '10分钟前',
        icon: '📑',
        title: '申请获取融资 BP',
        desc: '来源：DreamCanvas 产品页',
        rejectText: '忽略',
        approveText: '同意并发送'
    },
    {
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Investor2',
        name: 'Jason Ma',
        role: '腾讯投资 · 分析师',
        time: '2小时前',
        icon: '📅',
        title: '预约路演会议',
        desc: '期望时间:下周三 14:00',
        rejectText: '婉拒',
        approveText: '确认排期'
    },
    {
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Founder2',
        name: 'Lisa',
        role: 'DesignTool 创始人',
        time: '昨天',
        icon: '💬',
        title: '请求交换联系方式',
        desc: '留言：希望能聊聊 API 合作',
        rejectText: '忽略',
        approveText: '同意互换'
    }
]

export const MOCK_REVIEW_LIST = [
    {
        targetIcon: 'https://api.dicebear.com/7.x/identicon/svg?seed=Mid',
        targetName: 'Midjourney V6',
        stars: '★★★★★',
        content: '这代的细节生成能力简直逆天，特别是对光影的处理。不过订阅费确实稍微有点贵了。',
        date: '2024.11.20',
        likes: '128'
    },
    {
        targetIcon: 'https://api.dicebear.com/7.x/identicon/svg?seed=Notion',
        targetName: 'Notion AI',
        stars: '★★★★☆',
        content: '写作辅助功能很实用，但是自动总结有时候会漏掉关键信息，希望改进。',
        date: '2024.10.05',
        likes: '45'
    }
]
