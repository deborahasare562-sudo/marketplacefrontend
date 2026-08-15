<template>
  <div class="bottom-nav" style="display: flex;">
    <RouterLink
      to="/"
      class="flex flex-col items-center gap-1 px-3 py-1 transition-colors"
      :style="isActive('/') ? 'color: var(--primary);' : 'color: var(--text-tertiary);'"
    >
      <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
      <span class="text-xs font-medium">Home</span>
    </RouterLink>

    <RouterLink
      to="/listings/create"
      class="flex flex-col items-center gap-1 px-3 py-1 transition-colors"
      :style="isActive('/listings/create') ? 'color: var(--primary);' : 'color: var(--text-tertiary);'"
    >
      <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="16"/>
        <line x1="8" y1="12" x2="16" y2="12"/>
      </svg>
      <span class="text-xs font-medium">Sell</span>
    </RouterLink>

    <RouterLink
      to="/activity"
      class="flex flex-col items-center gap-1 px-3 py-1 transition-colors relative"
      :style="isActive('/activity') ? 'color: var(--primary);' : 'color: var(--text-tertiary);'"
    >
      <div class="relative">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
        <span
          v-if="notifications.counts.pending_offers > 0 || notifications.counts.countered_offers > 0"
          class="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center"
          style="background: var(--danger); font-size: 9px; font-weight: 700;"
        >
          {{ notifications.counts.pending_offers + notifications.counts.countered_offers }}
        </span>
      </div>
      <span class="text-xs font-medium">Activity</span>
    </RouterLink>

    <RouterLink
      to="/conversations"
      class="flex flex-col items-center gap-1 px-3 py-1 transition-colors"
      :style="isActive('/conversations') ? 'color: var(--primary);' : 'color: var(--text-tertiary);'"
    >
      <div class="relative">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
        <span
          v-if="notifications.counts.unread_messages > 0"
          class="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center"
          style="background: var(--danger); font-size: 9px; font-weight: 700;"
        >
          {{ notifications.counts.unread_messages > 9 ? '9+' : notifications.counts.unread_messages }}
        </span>
      </div>
      <span class="text-xs font-medium">Messages</span>
    </RouterLink>

    <RouterLink
      to="/profile"
      class="flex flex-col items-center gap-1 px-3 py-1 transition-colors"
      :style="isActive('/profile') ? 'color: var(--primary);' : 'color: var(--text-tertiary);'"
    >
      <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
      <span class="text-xs font-medium">Profile</span>
    </RouterLink>
  </div>
</template>

<script setup>
import { RouterLink, useRoute } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

const route = useRoute()
const notifications = useNotificationStore()

function isActive(path) {
  return path === '/' ? route.path === '/' : route.path.startsWith(path)
}
</script>
