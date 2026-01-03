import { ref } from 'vue'
import { loadGuestInfo, loadGuestActivities } from '@/utils/profileHelpers.js'

export function useProfileData() {
    const loading = ref(true)
    const userInfo = ref({})
    const stats = ref({
        fans: 0,
        following: 0,
        posts: 0
    })
    const projects = ref([])
    const wishList = ref([])
    const upcomingTickets = ref([])
    const historyList = ref([])

    async function loadGuestProfile(guestId) {
        try {
            console.log('[useProfileData] === START ===')
            console.log('[useProfileData] Guest ID:', guestId)
            loading.value = true

            // Load guest info
            console.log('[useProfileData] Calling loadGuestInfo...')
            const guestResult = await loadGuestInfo(guestId)
            console.log('[useProfileData] loadGuestInfo returned:', JSON.stringify(guestResult))

            if (!guestResult.success) {
                console.error('[useProfileData] loadGuestInfo FAILED:', guestResult.error)
                return guestResult
            }

            console.log('[useProfileData] Setting data...')
            userInfo.value = guestResult.userInfo
            stats.value = guestResult.stats
            projects.value = guestResult.projects
            wishList.value = guestResult.wishList
            console.log('[useProfileData] userInfo.value NOW:', JSON.stringify(userInfo.value))

            // Load activities
            console.log('[useProfileData] Calling loadGuestActivities...')
            const activitiesResult = await loadGuestActivities(guestId)
            console.log('[useProfileData] loadGuestActivities returned:', JSON.stringify(activitiesResult))

            if (activitiesResult.success) {
                upcomingTickets.value = activitiesResult.upcomingTickets
                historyList.value = activitiesResult.historyList
            }

            console.log('[useProfileData] === SUCCESS ===')
            return {
                success: true,
                qrCode: guestResult.qrCode
            }
        } catch (error) {
            console.error('[useProfileData] === ERROR ===', error)
            return {
                success: false,
                error: error.message || '加载失败'
            }
        } finally {
            loading.value = false
            console.log('[useProfileData] Loading finished')
        }
    }

    return {
        loading,
        userInfo,
        stats,
        projects,
        wishList,
        upcomingTickets,
        historyList,
        loadGuestProfile
    }
}
