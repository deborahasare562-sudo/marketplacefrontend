import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api/axios'

export const useNotificationStore = defineStore('notifications', () => {
  const counts = ref({
    total: 0,
    unread_messages: 0,
    pending_offers: 0,
    countered_offers: 0,
    accepted_offers: 0,
    approved_listings: 0,
    rejected_listings: 0,
  })

  let pollInterval = null

  async function fetchCounts() {
    try {
      const res = await api.get('/notifications/counts')
      counts.value = res.data
    } catch (e) {
      // silently fail — user may not be logged in
    }
  }

  function startPolling() {
    fetchCounts()
    pollInterval = setInterval(fetchCounts, 10000)
  }

  function stopPolling() {
    if (pollInterval) {
      clearInterval(pollInterval)
      pollInterval = null
    }
  }

  const hasNotifications = computed(() => counts.value.total > 0)

  return {
    counts,
    fetchCounts,
    startPolling,
    stopPolling,
    hasNotifications,
  }
})
