<template>
  <div class="min-h-screen" style="background: var(--bg);">
    <NavBar :dark-mode="darkMode" @toggle-dark="toggleDark" />
    <RouterView />
    <MobileNav v-if="auth.isAuthenticated && !auth.isAdmin" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { RouterView } from 'vue-router'
import NavBar from '@/components/ui/NavBar.vue'
import MobileNav from '@/components/ui/MobileNav.vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

const auth = useAuthStore()
const notifications = useNotificationStore()
const darkMode = ref(false)

onMounted(() => {
  darkMode.value = localStorage.getItem('darkMode') === 'true'
  applyDark(darkMode.value)
  if (auth.isAuthenticated) {
    notifications.startPolling()
  }
})

watch(() => auth.isAuthenticated, (val) => {
  if (val) {
    notifications.startPolling()
  } else {
    notifications.stopPolling()
  }
})

function toggleDark() {
  darkMode.value = !darkMode.value
  localStorage.setItem('darkMode', darkMode.value)
  applyDark(darkMode.value)
}

function applyDark(val) {
  if (val) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}
</script>
