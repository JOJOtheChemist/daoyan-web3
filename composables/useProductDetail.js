import { ref, reactive } from 'vue';

export function useProductDetail() {
    const loading = ref(true);
    const productId = ref('');
    const isFavorite = ref(false);

    const productData = reactive({
        icon: '🚀',
        name: '',
        coverImage: '',
        logo: '',
        slogan: '',
        launchDate: '',
        tags: [],
        links: [],
        bpFileUrl: ''
    });

    const userStats = ref([
        { value: '0', label: '浏览量', highlight: false },
        { value: '0', label: '平台评分', highlight: true }
    ]);

    const features = ref([]);
    const introduction = ref('');
    const moreDescription = ref('');
    const founders = ref([]);

    const rating = reactive({
        score: 0,
        maxScore: 5.0,
        count: 0
    });

    const reviews = ref([]);

    async function fetchProductDetail(id) {
        if (!id) return;
        productId.value = id;
        loading.value = true;
        try {
            const appMain = uniCloud.importObject('app-main');
            const res = await appMain.getProductDetail({ id: productId.value });

            if (res.code === 0) {
                const data = res.data;

                // Map basic info
                productData.icon = data.logo_image || '🚀';
                productData.name = data.name;
                productData.coverImage = data.cover_image;
                productData.logo = data.logo_image;
                productData.slogan = data.description;
                productData.launchDate = data.created_at ?
                    new Date(data.created_at).getFullYear() + '.' + (new Date(data.created_at).getMonth() + 1) :
                    '2024.01';
                productData.tags = data.tags || [];
                productData.links = data.links || [];
                productData.bpFileUrl = data.bp_file_url || '';

                introduction.value = data.introduction || data.description;
                moreDescription.value = data.more_description || '';
                features.value = data.features || [];

                // Stats
                const viewCount = data.view_count || 0;
                let ratingValue = '0.0';
                let reviewCount = 0;

                if (data.review_stats) {
                    if (data.review_stats.avg_score) ratingValue = Number(data.review_stats.avg_score).toFixed(1);
                    if (data.review_stats.count) reviewCount = data.review_stats.count;
                } else if (data.rating) {
                    ratingValue = String(data.rating).replace('⭐', '');
                }

                userStats.value = [
                    { value: String(viewCount), label: '浏览量', highlight: false },
                    { value: ratingValue, label: '平台评分', highlight: true }
                ];

                rating.score = Number(ratingValue);
                rating.count = reviewCount;

                // Founders
                if (data.founder_details) {
                    founders.value = data.founder_details.map(f => ({
                        id: f._id,
                        name: f.name,
                        position: f.title,
                        avatar: f.avatar,
                        introduction: f.bio,
                        followed: false,
                        requested: false
                    }));
                }

                if (uni.getStorageSync('uni_id_token')) {
                    fetchFavoriteStatus();
                }
            } else {
                uni.showToast({ title: res.message, icon: 'none' });
            }
        } catch (e) {
            console.error('Fetch Product Error:', e);
            uni.showToast({ title: '加载失败', icon: 'none' });
        } finally {
            loading.value = false;
        }
    }

    async function loadReviews() {
        if (!productId.value) return;
        try {
            const appMain = uniCloud.importObject('app-main');
            const res = await appMain.getProductReviews({
                product_id: productId.value,
                page: 1,
                page_size: 10
            });

            if (res.code === 0 && res.data.reviews) {
                reviews.value = res.data.reviews.map(review => ({
                    username: review.user_info ? (review.user_info.nickname || '匿名用户') : '匿名用户',
                    avatar: review.user_info?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + review._id,
                    stars: review.rating,
                    content: review.review_text,
                    images: review.images || []
                }));
                rating.count = res.data.reviews.length;
            } else {
                reviews.value = [];
            }
        } catch (error) {
            console.error('Load Reviews Error:', error);
        }
    }

    async function fetchFavoriteStatus() {
        if (!uni.getStorageSync('uni_id_token')) return;
        try {
            const userCenter = uniCloud.importObject('user-center');
            const res = await userCenter.checkFavoriteStatus({ id: productId.value, type: 'product' });
            if (res.code === 0) {
                isFavorite.value = res.data.liked;
            }
        } catch (e) {
            console.error('Check Favorite Status Error:', e);
        }
    }

    async function handleLike() {
        if (!uni.getStorageSync('uni_id_token')) {
            uni.showToast({ title: '请先登录', icon: 'none' });
            return;
        }
        try {
            const userCenter = uniCloud.importObject('user-center');
            const res = await userCenter.toggleFavorite({ id: productId.value, type: 'product' });

            if (res.code === 0) {
                isFavorite.value = res.data.liked;
                uni.showToast({
                    title: isFavorite.value ? '已收藏' : '已取消收藏',
                    icon: 'none',
                    duration: 1000
                });
            } else {
                uni.showToast({ title: res.message || '操作失败', icon: 'none' });
            }
        } catch (e) {
            console.error('Like Error:', e);
            uni.showToast({ title: '操作异常', icon: 'none' });
        }
    }

    function handleViewBP() {
        if (productData.bpFileUrl) {
            uni.showLoading({ title: '打开文档中...' });
            uni.downloadFile({
                url: productData.bpFileUrl,
                success: (res) => {
                    if (res.statusCode === 200) {
                        uni.openDocument({
                            filePath: res.tempFilePath,
                            success: () => uni.hideLoading(),
                            fail: () => {
                                uni.hideLoading();
                                uni.showToast({ title: '无法打开文档', icon: 'none' });
                            }
                        });
                    }
                },
                fail: () => {
                    uni.hideLoading();
                    uni.showToast({ title: '下载失败', icon: 'none' });
                }
            });
        }
    }

    return {
        loading,
        productId,
        isFavorite,
        productData,
        userStats,
        features,
        introduction,
        moreDescription,
        founders,
        rating,
        reviews,
        fetchProductDetail,
        loadReviews,
        handleLike,
        handleViewBP
    };
}
