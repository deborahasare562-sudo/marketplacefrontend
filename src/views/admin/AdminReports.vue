<template>
  <div class="page max-w-4xl">
    <div class="flex items-center gap-3 mb-6 animate-fade-up">
      <RouterLink to="/admin" class="btn btn-ghost btn-sm p-2">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </RouterLink>
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Reports</h1>
    </div>

    <div v-if="loading" class="space-y-4">
      <div v-for="i in 4" :key="i" class="skeleton h-40 rounded-2xl"></div>
    </div>

    <div v-else class="space-y-6 animate-fade-up">
      <!-- Listing stats -->
      <div class="card p-6">
        <p class="font-semibold mb-4" style="color: var(--text-primary);">Listing activity</p>
        <div class="grid grid-cols-3 md:grid-cols-6 gap-4">
          <div v-for="(val, key) in listingStats" :key="key" class="text-center">
            <p class="text-2xl font-bold" style="color: var(--text-primary);">{{ val }}</p>
            <p class="section-label mt-1">{{ key }}</p>
          </div>
        </div>
        <div class="divider"></div>
        <p class="section-label mb-3">By category</p>
        <div class="space-y-2">
          <div v-for="cat in listings.by_category" :key="cat.category" class="flex items-center gap-3">
            <span class="text-sm flex-1" style="color: var(--text-primary);">{{ cat.category }}</span>
            <div class="flex-1 h-2 rounded-full overflow-hidden" style="background: var(--surface-secondary);">
              <div class="h-full rounded-full" style="background: var(--primary);" :style="`width: ${(cat.total / maxCat) * 100}%`"></div>
            </div>
            <span class="text-sm font-bold price" style="color: var(--primary);">{{ cat.total }}</span>
          </div>
        </div>
      </div>

      <!-- User stats -->
      <div class="card p-6">
        <p class="font-semibold mb-4" style="color: var(--text-primary);">User activity</p>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div v-for="(val, key) in userStats" :key="key" class="text-center">
            <p class="text-2xl font-bold" style="color: var(--text-primary);">{{ val }}</p>
            <p class="section-label mt-1">{{ key }}</p>
          </div>
        </div>
        <div class="divider"></div>
        <p class="section-label mb-3">Top sellers</p>
        <div class="space-y-2">
          <div v-for="seller in users.top_sellers" :key="seller.id" class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white" style="background: linear-gradient(135deg, #6366F1, #8B5CF6);">
              {{ seller.name?.charAt(0) }}
            </div>
            <span class="text-sm flex-1" style="color: var(--text-primary);">{{ seller.name }}</span>
            <span class="badge badge-primary">{{ seller.listings_count }} listings</span>
          </div>
        </div>
      </div>

      <!-- Offer stats -->
      <div class="card p-6">
        <p class="font-semibold mb-4" style="color: var(--text-primary);">Offer activity</p>
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div v-for="(val, key) in moderation.offer_activity" :key="key" class="text-center">
            <p class="text-2xl font-bold" style="color: var(--text-primary);">{{ val }}</p>
            <p class="section-label mt-1">{{ key }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/api/axios'

const listings = ref({})
const users = ref({})
const moderation = ref({})
const loading = ref(true)

const listingStats = computed(() => listings.value.summary || {})
const userStats = computed(() => users.value.summary || {})
const maxCat = computed(() => Math.max(...(listings.value.by_category?.map(c => c.total) || [1])))

onMounted(async () => {
  try {
    const [l, u, m] = await Promise.all([
      api.get('/admin/reports/listings'),
      api.get('/admin/reports/users'),
      api.get('/admin/reports/moderation'),
    ])
    listings.value = l.data
    users.value = u.data
    moderation.value = m.data
  } finally {
    loading.value = false
  }
})
</script>
