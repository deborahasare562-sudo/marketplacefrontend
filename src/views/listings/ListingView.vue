<template>
  <div class="page max-w-3xl">
    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="skeleton h-72 rounded-2xl"></div>
      <div class="skeleton h-8 w-3/4"></div>
      <div class="skeleton h-6 w-1/4"></div>
    </div>

    <div v-else-if="listing" class="animate-fade-up pb-40 md:pb-0">
      <!-- Images -->
      <div class="rounded-2xl overflow-hidden mb-6" style="background: var(--surface-secondary); height: 320px;">
        <img
          v-if="listing.images?.length"
          :src="`http://127.0.0.1:8000/storage/${listing.images[activeImage].path}`"
          :alt="listing.title"
          class="w-full h-full object-cover"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-7xl">📷</div>
      </div>

      <!-- Thumbnails -->
      <div v-if="listing.images?.length > 1" class="flex gap-2 mb-6 overflow-x-auto">
        <button
          v-for="(img, i) in listing.images"
          :key="img.id"
          @click="activeImage = i"
          class="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all"
          :style="activeImage === i ? 'border-color: var(--primary);' : 'border-color: transparent;'"
        >
          <img :src="`http://127.0.0.1:8000/storage/${img.path}`" class="w-full h-full object-cover" />
        </button>
      </div>

      <!-- Details card — full content always shown -->
      <div class="card p-6 mb-4">
        <div class="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 class="text-2xl font-bold mb-1" style="color: var(--text-primary);">{{ listing.title }}</h1>
            <p class="text-sm" style="color: var(--text-secondary);">
              📍 {{ listing.location?.name }}, {{ listing.location?.campus }}
            </p>
          </div>
          <div class="text-right flex-shrink-0">
            <div class="price text-3xl font-bold" style="color: var(--primary);">£{{ listing.price }}</div>
            <span class="badge" :class="statusBadge(listing.status)">{{ listing.status }}</span>
          </div>
        </div>

        <div class="divider"></div>

        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p class="section-label mb-1">Category</p>
            <p class="font-medium text-sm" style="color: var(--text-primary);">{{ listing.category?.name }}</p>
          </div>
          <div>
            <p class="section-label mb-1">Condition</p>
            <p class="font-medium text-sm" style="color: var(--text-primary);">{{ conditionLabel(listing.condition) }}</p>
          </div>
          <div>
            <p class="section-label mb-1">Posted by</p>
            <p class="font-medium text-sm" style="color: var(--text-primary);">{{ listing.user?.name }}</p>
          </div>
        </div>

        <div class="divider"></div>

        <p class="section-label mb-2">Description</p>
        <p class="text-sm leading-relaxed" style="color: var(--text-secondary);">{{ listing.description }}</p>
      </div>

      <!-- Not authenticated -->
      <div v-if="!auth.isAuthenticated" class="card p-6 text-center">
        <p class="mb-4" style="color: var(--text-secondary);">Sign in to message or make an offer</p>
        <RouterLink to="/login" class="btn btn-primary">Sign in</RouterLink>
      </div>

      <!-- Own listing -->
      <div v-else-if="listing.user?.id === auth.user?.id" class="card p-4 text-center">
        <p class="text-sm" style="color: var(--text-secondary);">This is your listing</p>
      </div>

      <!-- Not available -->
      <div v-else-if="listing.status !== 'available'" class="card p-4 text-center">
        <p class="text-sm" style="color: var(--text-secondary);">This listing is no longer available</p>
      </div>

      <!-- Desktop actions — inline after card -->
      <div v-if="showActions" class="hidden md:flex gap-3 mt-4">
        <button @click="startConversation" :disabled="actionLoading" class="btn btn-secondary flex-1">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          Message seller
        </button>
        <button @click="showOfferModal = true" class="btn btn-primary flex-1">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
            <line x1="7" y1="7" x2="7.01" y2="7"/>
          </svg>
          Make an offer
        </button>
      </div>
    </div>

    <!-- Mobile actions — fixed above bottom nav -->
    <div
      v-if="showActions && !loading"
      class="md:hidden fixed left-0 right-0 z-30 px-4 py-3"
      style="bottom: 65px; background: var(--surface); border-top: 1px solid var(--border);"
    >
      <div class="flex gap-3">
        <button @click="startConversation" :disabled="actionLoading" class="btn btn-secondary flex-1">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          Message
        </button>
        <button @click="showOfferModal = true" class="btn btn-primary flex-1">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
            <line x1="7" y1="7" x2="7.01" y2="7"/>
          </svg>
          Make offer
        </button>
      </div>
    </div>

    <!-- Offer modal -->
    <div v-if="showOfferModal" class="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" style="background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);">
      <div class="card p-6 w-full max-w-md animate-fade-up">
        <h3 class="text-lg font-bold mb-4" style="color: var(--text-primary);">Make an offer</h3>
        <p class="text-sm mb-4" style="color: var(--text-secondary);">
          Listed at <span class="price font-bold" style="color: var(--primary);">£{{ listing?.price }}</span>
        </p>

        <div class="mb-4">
          <label class="section-label mb-2 block">Your offer (£)</label>
          <input v-model="offerAmount" type="number" step="0.01" placeholder="0.00" class="input" />
        </div>
        <div class="mb-6">
          <label class="section-label mb-2 block">Note (optional)</label>
          <textarea v-model="offerNote" rows="3" placeholder="Add a message with your offer..." class="input resize-none"></textarea>
        </div>

        <div class="flex gap-3">
          <button @click="showOfferModal = false" class="btn btn-secondary flex-1">Cancel</button>
          <button @click="submitOffer" :disabled="actionLoading || !offerAmount" class="btn btn-primary flex-1">
            <span v-if="actionLoading" class="spinner w-4 h-4"></span>
            <span v-else>Submit offer</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/api/axios'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const listing = ref(null)
const loading = ref(true)
const activeImage = ref(0)
const showOfferModal = ref(false)
const offerAmount = ref('')
const offerNote = ref('')
const actionLoading = ref(false)
const toast = ref(null)

const showActions = computed(() => {
  return auth.isAuthenticated &&
    listing.value?.user?.id !== auth.user?.id &&
    listing.value?.status === 'available'
})

const conditionMap = { new: 'New', like_new: 'Like new', good: 'Good', fair: 'Fair' }
function conditionLabel(c) { return conditionMap[c] || c }

function statusBadge(s) {
  return {
    available: 'badge-success',
    reserved: 'badge-warning',
    sold: 'badge-gray',
    pending: 'badge-primary'
  }[s] || 'badge-gray'
}

function showToast(msg) {
  toast.value = msg
  setTimeout(() => toast.value = null, 3000)
}

async function fetchListing() {
  try {
    const res = await api.get(`/listings/${route.params.id}`)
    listing.value = res.data.listing
  } finally {
    loading.value = false
  }
}

async function startConversation() {
  actionLoading.value = true
  try {
    const res = await api.post('/conversations', {
      listing_id: listing.value.id,
      message: `Hi, I am interested in your listing: ${listing.value.title}`
    })
    router.push(`/conversations/${res.data.conversation.id}`)
  } catch (e) {
    if (e.response?.data?.conversation) {
      router.push(`/conversations/${e.response.data.conversation.id}`)
    }
  } finally {
    actionLoading.value = false
  }
}

async function submitOffer() {
  if (!offerAmount.value) return
  actionLoading.value = true
  try {
    await api.post('/offers', {
      listing_id: listing.value.id,
      amount: offerAmount.value,
      note: offerNote.value,
    })
    showOfferModal.value = false
    showToast('Offer submitted successfully!')
  } catch (e) {
    showToast(e.response?.data?.message || 'Failed to submit offer')
  } finally {
    actionLoading.value = false
  }
}

onMounted(fetchListing)
</script>
