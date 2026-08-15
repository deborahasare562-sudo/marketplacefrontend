<template>
  <div class="page max-w-5xl">
    <div class="flex items-center justify-between mb-8 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Admin Panel</h1>
        <p class="text-sm" style="color: var(--text-secondary);">UWS Marketplace management</p>
      </div>
      
    </div>

    <!-- Nav -->
    <div class="flex gap-2 overflow-x-auto pb-2 mb-8 animate-fade-up stagger-1">
      <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="btn btn-sm flex-shrink-0 btn-secondary">
        {{ link.label }}
      </RouterLink>
    </div>

    <!-- Stats -->
    <div v-if="loading" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div v-for="i in 4" :key="i" class="skeleton h-28 rounded-2xl"></div>
    </div>

    <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div class="card p-5 animate-fade-up stagger-1">
        <p class="section-label mb-2">Total users</p>
        <p class="text-3xl font-bold" style="color: var(--text-primary);">{{ stats.users?.summary?.total || 0 }}</p>
        <p class="text-xs mt-1" style="color: var(--secondary);">{{ stats.users?.summary?.active || 0 }} active</p>
      </div>
      <div class="card p-5 animate-fade-up stagger-2">
        <p class="section-label mb-2">Total listings</p>
        <p class="text-3xl font-bold" style="color: var(--text-primary);">{{ stats.listings?.summary?.total || 0 }}</p>
        <p class="text-xs mt-1" style="color: var(--accent);">{{ stats.listings?.summary?.pending || 0 }} pending</p>
      </div>
      <div class="card p-5 animate-fade-up stagger-3">
        <p class="section-label mb-2">Sold</p>
        <p class="text-3xl font-bold" style="color: var(--text-primary);">{{ stats.listings?.summary?.sold || 0 }}</p>
        <p class="text-xs mt-1" style="color: var(--text-tertiary);">items sold</p>
      </div>
      <div class="card p-5 animate-fade-up stagger-4">
        <p class="section-label mb-2">Offers</p>
        <p class="text-3xl font-bold" style="color: var(--text-primary);">{{ stats.moderation?.offer_activity?.total || 0 }}</p>
        <p class="text-xs mt-1" style="color: var(--secondary);">{{ stats.moderation?.offer_activity?.accepted || 0 }} accepted</p>
      </div>
    </div>

    <!-- Recent listings -->
    <div class="card p-6 animate-fade-up">
      <div class="flex items-center justify-between mb-4">
        <p class="font-semibold" style="color: var(--text-primary);">Recent listings</p>
        <RouterLink to="/admin/listings" class="btn btn-ghost btn-sm" style="color: var(--primary);">View all</RouterLink>
      </div>
      <div class="space-y-3">
        <div v-for="listing in stats.listings?.recent_listings?.slice(0, 5)" :key="listing.id" class="flex items-center gap-3 py-2 border-b" style="border-color: var(--border);">
          <span class="badge" :class="statusBadge(listing.status)">{{ listing.status }}</span>
          <span class="text-sm flex-1 truncate" style="color: var(--text-primary);">{{ listing.title }}</span>
          <span class="price text-sm font-bold" style="color: var(--primary);">£{{ listing.price }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/api/axios'

const auth = useAuthStore()
const router = useRouter()
const stats = ref({})
const loading = ref(true)

const links = [
  { to: '/admin', label: '📊 Dashboard' },
  { to: '/admin/listings', label: '📦 Listings' },
  { to: '/admin/users', label: '👥 Users' },
  { to: '/admin/categories', label: '🏷️ Categories' },
  { to: '/admin/locations', label: '📍 Locations' },
  { to: '/admin/reports', label: '📈 Reports' },
]

function statusBadge(s) {
  return { available: 'badge-success', reserved: 'badge-warning', sold: 'badge-gray', pending: 'badge-primary', rejected: 'badge-danger' }[s] || 'badge-gray'
}

onMounted(async () => {
  try {
    const [listings, users, moderation] = await Promise.all([
      api.get('/admin/reports/listings'),
      api.get('/admin/reports/users'),
      api.get('/admin/reports/moderation'),
    ])
    stats.value = { listings: listings.data, users: users.data, moderation: moderation.data }
  } finally {
    loading.value = false
  }
})
</script>
