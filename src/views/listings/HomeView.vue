<template>
  <div class="page">
    <!-- Hero -->
    <div class="mb-8">
      <div
        class="relative rounded-2xl overflow-hidden"
        style="background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #06B6D4 100%); padding: 48px 32px 48px 32px;"
      >
        <div class="relative z-10">
          <span
            class="badge mb-4 inline-flex"
            style="background: rgba(255,255,255,0.2); color: white; backdrop-filter: blur(8px);"
          >
            🎓 UWS Students Only
          </span>
          <h1 class="text-3xl md:text-5xl font-bold text-white mb-3 leading-tight">
            Buy and sell<br/>within UWS
          </h1>
          <p class="mb-6 max-w-md" style="color: rgba(255,255,255,0.85); font-size: 16px; line-height: 1.6;">
            Textbooks, furniture, electronics — find what you need from fellow students.
          </p>
          <div class="flex gap-2 max-w-lg">
            <div class="flex-1 relative">
              <svg
                class="absolute left-3 top-1/2 -translate-y-1/2"
                width="18" height="18" fill="none" stroke="#9CA3AF" stroke-width="2" viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                v-model="search"
                @input="fetchListings"
                placeholder="Search listings..."
                class="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                style="background: rgba(255,255,255,0.95); color: #0F1117;"
              />
            </div>
            <RouterLink
              to="/listings/create"
              class="btn btn-lg flex-shrink-0"
              style="background: white; color: #6366F1; font-weight: 700; border-radius: 12px;"
            >
              + Sell
            </RouterLink>
          </div>
        </div>
        <div
          class="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 pointer-events-none"
          style="background: radial-gradient(circle, white, transparent); transform: translate(30%, -30%);"
        ></div>
        <div
          class="absolute bottom-0 left-1/2 w-40 h-40 rounded-full opacity-10 pointer-events-none"
          style="background: radial-gradient(circle, white, transparent); transform: translate(-50%, 50%);"
        ></div>
      </div>
    </div>

    <!-- Campus filter -->
    <div class="mb-4">
      <p class="section-label mb-2">Filter by campus</p>
      <div class="flex gap-2 overflow-x-auto pb-2">
        <button
          v-for="campus in campuses"
          :key="campus"
          @click="toggleCampus(campus)"
          class="btn btn-sm flex-shrink-0"
          :style="selectedCampus === campus
            ? 'background: #0F1117; color: white;'
            : 'background: var(--surface); color: var(--text-secondary); border: 1.5px solid var(--border);'"
        >
          {{ campus === '' ? '🌍 All campuses' : '📍 ' + campus }}
        </button>
      </div>
    </div>

    <!-- Category filter -->
    <div class="flex gap-2 overflow-x-auto pb-2 mb-6">
      <button
        v-for="cat in categories"
        :key="cat.id"
        @click="toggleCategory(cat.id)"
        class="btn btn-sm flex-shrink-0"
        :style="selectedCategory === cat.id
          ? 'background: var(--primary); color: white;'
          : 'background: var(--surface); color: var(--text-secondary); border: 1.5px solid var(--border);'"
      >
        {{ cat.name }}
      </button>
    </div>

    <!-- Price and condition filters -->
    <div class="flex gap-3 mb-6">
      <div class="flex items-center gap-2 flex-1 max-w-xs">
        <input
          v-model="minPrice"
          @input="fetchListings"
          type="number"
          placeholder="Min £"
          class="input text-sm"
          style="padding: 8px 12px;"
        />
        <span style="color: var(--text-tertiary);">—</span>
        <input
          v-model="maxPrice"
          @input="fetchListings"
          type="number"
          placeholder="Max £"
          class="input text-sm"
          style="padding: 8px 12px;"
        />
      </div>
      <select
        v-model="condition"
        @change="fetchListings"
        class="input text-sm"
        style="max-width: 140px; padding: 8px 12px;"
      >
        <option value="">Any condition</option>
        <option value="new">New</option>
        <option value="like_new">Like new</option>
        <option value="good">Good</option>
        <option value="fair">Fair</option>
      </select>
    </div>

    <!-- Active filters summary -->
    <div v-if="selectedCampus || selectedCategory" class="flex items-center gap-2 mb-4">
      <span class="text-sm" style="color: var(--text-secondary);">Showing:</span>
      <span v-if="selectedCampus" class="badge badge-primary">📍 {{ selectedCampus }}</span>
      <span v-if="selectedCategory" class="badge badge-primary">
        {{ categories.find(c => c.id === selectedCategory) && categories.find(c => c.id === selectedCategory).name }}
      </span>
      <button
        @click="clearFilters"
        class="btn btn-ghost btn-sm text-xs"
        style="color: var(--danger);"
      >
        Clear all
      </button>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <div v-for="i in 8" :key="i" class="card overflow-hidden">
        <div class="skeleton h-44"></div>
        <div class="p-4 space-y-2">
          <div class="skeleton h-4 w-3/4"></div>
          <div class="skeleton h-3 w-1/2"></div>
          <div class="skeleton h-5 w-1/3"></div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="listings.length === 0" class="empty-state animate-fade-up">
      <div class="text-6xl mb-4">📦</div>
      <h3 class="text-lg font-semibold mb-2" style="color: var(--text-primary);">No listings found</h3>
      <p class="text-sm mb-6">Try adjusting your filters or be the first to sell something!</p>
      <RouterLink to="/listings/create" class="btn btn-primary">Post a listing</RouterLink>
    </div>

    <!-- Listings grid -->
    <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <RouterLink
        v-for="(listing, i) in listings"
        :key="listing.id"
        :to="'/listings/' + listing.id"
        class="card overflow-hidden block"
        :class="'stagger-' + Math.min(i + 1, 4)"
      >
        <div class="relative h-44 overflow-hidden" style="background: var(--surface-secondary);">
          <img
            v-if="listing.images && listing.images.length"
            :src="'http://127.0.0.1:8000/storage/' + listing.images[0].path"
            :alt="listing.title"
            class="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-4xl">📷</div>
          <div class="absolute top-2 left-2">
            <span class="badge badge-gray text-xs" style="backdrop-filter: blur(8px);">
              {{ conditionLabel(listing.condition) }}
            </span>
          </div>
          <div class="absolute top-2 right-2">
            <span
              class="badge text-xs"
              style="background: rgba(0,0,0,0.6); color: white; backdrop-filter: blur(8px);"
            >
              {{ listing.location && listing.location.campus }}
            </span>
          </div>
        </div>
        <div class="p-3">
          <p
            class="font-semibold text-sm leading-tight mb-1"
            style="color: var(--text-primary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;"
          >{{ listing.title }}</p>
          <p class="text-xs mb-2" style="color: var(--text-tertiary);">
            {{ listing.location && listing.location.name }}
          </p>
          <div class="flex items-center justify-between">
            <span class="price text-base font-bold" style="color: var(--primary);">£{{ listing.price }}</span>
            <span class="badge badge-success text-xs">Available</span>
          </div>
        </div>
      </RouterLink>
    </div>

    <!-- Pagination -->
    <div v-if="pagination && pagination.last_page > 1" class="flex justify-center gap-2 mt-8">
      <button
        v-for="page in pagination.last_page"
        :key="page"
        @click="goToPage(page)"
        class="btn btn-sm"
        :style="pagination.current_page === page
          ? 'background: var(--primary); color: white;'
          : 'background: var(--surface); color: var(--text-secondary); border: 1.5px solid var(--border);'"
      >
        {{ page }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/api/axios'

const auth = useAuthStore()
const listings = ref([])
const categories = ref([])
const pagination = ref(null)
const loading = ref(true)
const search = ref('')
const selectedCategory = ref('')
const selectedCampus = ref('')
const minPrice = ref('')
const maxPrice = ref('')
const condition = ref('')
const currentPage = ref(1)

const campuses = ['', 'Paisley', 'Lanarkshire', 'Ayr', 'Dumfries', 'London']

const conditionMap = { new: 'New', like_new: 'Like new', good: 'Good', fair: 'Fair' }
function conditionLabel(c) { return conditionMap[c] || c }

async function fetchCategories() {
  const res = await api.get('/categories')
  categories.value = [{ id: '', name: 'All' }, ...res.data.categories]
}

async function fetchListings() {
  loading.value = true
  try {
    const params = { page: currentPage.value }
    if (search.value) params.search = search.value
    if (selectedCategory.value) params.category_id = selectedCategory.value
    if (minPrice.value) params.min_price = minPrice.value
    if (maxPrice.value) params.max_price = maxPrice.value
    if (condition.value) params.condition = condition.value
    if (selectedCampus.value) params.campus = selectedCampus.value
    const res = await api.get('/listings', { params })
    listings.value = res.data.data
    pagination.value = res.data
  } finally {
    loading.value = false
  }
}

function toggleCampus(campus) {
  selectedCampus.value = selectedCampus.value === campus ? '' : campus
  currentPage.value = 1
  fetchListings()
}

function toggleCategory(id) {
  selectedCategory.value = selectedCategory.value === id ? '' : id
  currentPage.value = 1
  fetchListings()
}

function clearFilters() {
  selectedCampus.value = ''
  selectedCategory.value = ''
  minPrice.value = ''
  maxPrice.value = ''
  condition.value = ''
  currentPage.value = 1
  fetchListings()
}

function goToPage(page) {
  currentPage.value = page
  fetchListings()
}

onMounted(() => {
  if (auth.userCampus) {
    selectedCampus.value = auth.userCampus
  }
  fetchCategories()
  fetchListings()
})
</script>
