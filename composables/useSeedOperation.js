/**
 * Composable for seed operations
 * Provides shared state management and utilities for database seeding operations
 */
import { ref } from 'vue';

export function useSeedOperation() {
    const loading = ref(false);
    const results = ref([]);

    /**
     * Execute a seed operation with standardized error handling
     */
    const executeOperation = async (operation, options = {}) => {
        const {
            successTitle = '操作完成',
            errorTitle = '操作失败',
            formatResult = null
        } = options;

        loading.value = true;
        results.value = [];

        try {
            const result = await operation();
            loading.value = false;

            // Handle different result formats
            if (result.success !== undefined) {
                // Format: { success: true, count: 10, ... }
                if (result.success) {
                    if (formatResult) {
                        results.value = formatResult(result);
                    }

                    uni.showToast({
                        title: successTitle,
                        icon: 'success'
                    });
                    return { success: true, result };
                } else {
                    throw new Error(result.error || '操作失败');
                }
            } else if (result.code !== undefined) {
                // Format: { code: 0, message: '...', count: 10 }
                if (result.code === 0) {
                    if (formatResult) {
                        results.value = formatResult(result);
                    }

                    uni.showModal({
                        title: successTitle,
                        content: result.message || '操作成功',
                        showCancel: false
                    });
                    return { success: true, result };
                } else {
                    throw new Error(result.message || '操作失败');
                }
            }

            return { success: true, result };
        } catch (error) {
            loading.value = false;
            console.error('Operation failed:', error);

            uni.showModal({
                title: errorTitle,
                content: error.message || '未知错误',
                showCancel: false
            });

            return { success: false, error };
        }
    };

    return {
        loading,
        results,
        executeOperation
    };
}
