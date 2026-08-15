<template>
  <nav style="background: var(--surface); border-bottom: 1px solid var(--border);" class="sticky top-0 z-40 backdrop-blur-md">
    <div class="max-w-7xl mx-auto px-4 md:px-6">
      <div class="flex items-center justify-between h-16">

        <!-- Logo -->
        <RouterLink to="/" class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl flex items-center justify-center" style="background: linear-gradient(135deg, #6366F1, #8B5CF6);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="white" stroke-width="2" stroke-linejoin="round"/>
              <path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="white" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="hidden sm:block">
            <span class="font-bold text-base" style="color: var(--text-primary);">UWS</span>
            <span class="font-bold text-base gradient-text"> Market</span>
          </div>
        </RouterLink>

        <!-- Desktop nav -->
        <div class="hidden md:flex items-center gap-1">
          <RouterLink to="/" class="btn btn-ghost btn-sm" style="color: var(--text-secondary);">Browse</RouterLink>

          <template v-if="auth.isAuthenticated && !auth.isAdmin">
            <RouterLink to="/listings/create" class="btn btn-ghost btn-sm" style="color: var(--text-secondary);">Sell</RouterLink>
            <RouterLink to="/activity" class="btn btn-ghost btn-sm" style="color: var(--text-secondary);">Activity</RouterLink>
            <RouterLink to="/conversations" class="btn btn-ghost btn-sm relative" style="color: var(--text-secondary);">
              Messages
              <span
                v-if="notifications.counts.unread_messages > 0"
                class="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center"
                style="background: var(--danger); font-size: 10px; font-weight: 700;"
              >
                {{ notifications.counts.unread_messages > 9 ? '9+' : notifications.counts.unread_messages }}
              </span>
            </RouterLink>
            <RouterLink to="/profile" class="btn btn-ghost btn-sm" style="color: var(--text-secondary);">Profile</RouterLink>
          </template>

          <template v-if="auth.isAdmin">
            <RouterLink to="/admin" class="btn btn-ghost btn-sm" style="color: var(--primary);">Admin Panel</RouterLink>
          </template>
        </div>

        <!-- Right side -->
        <div class="flex items-center gap-2">

          <!-- Notification bell -->
          <RouterLink
            v-if="auth.isAuthenticated && !auth.isAdmin"
            to="/activity"
            class="relative btn btn-ghost btn-sm p-2"
            style="color: var(--text-secondary);"
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
            </svg>
            <span
              v-if="notifications.hasNotifications"
              class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full text-white flex items-center justify-center"
              style="background: var(--danger); font-size: 10px; font-weight: 700;"
            >
              {{ notifications.counts.total > 9 ? '9+' : notifications.counts.total }}
            </span>
          </RouterLink>

          <!-- Dark mode toggle -->
          <button @click="$emit('toggle-dark')" class="btn btn-ghost btn-sm p-2" style="color: var(--text-secondary);">
            <svg v-if="darkMode" width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3a6 6 0 009 9 9 9 0 11-9-9z"/>
            </svg>
            <svg v-else width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="5"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          </button>

          <template v-if="auth.isAuthenticated">
            <button @click="handleLogout" class="btn btn-secondary btn-sm hidden md:flex">Logout</button>
          </template>
          <template v-else>
            <RouterLink to="/login" class="btn btn-ghost btn-sm hidden md:flex" style="color: var(--text-secondary);">Login</RouterLink>
            <RouterLink to="/register" class="btn btn-primary btn-sm">Register</RouterLink>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

defineProps({ darkMode: Boolean })
defineEmits(['toggle-dark'])

const auth = useAuthStore()
const router = useRouter()
const notifications = useNotificationStore()

async function handleLogout() {
  notifications.stopPolling()
  await auth.logout()
  router.push('/login')
}
</script>
