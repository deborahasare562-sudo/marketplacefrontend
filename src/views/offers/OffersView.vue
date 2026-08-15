<template>
  <div class="page max-w-2xl">
    <h1 class="text-2xl font-bold mb-6 animate-fade-up" style="color: var(--text-primary);">Offers</h1>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 4" :key="i" class="skeleton h-24 rounded-2xl"></div>
    </div>

    <div v-else class="space-y-8 animate-fade-up">
      <!-- Offers I made -->
      <div>
        <p class="section-label mb-3">Offers I made</p>
        <div v-if="!offers.buyer_offers?.length" class="empty-state card py-8">
          <p class="text-sm">You have not made any offers yet</p>
        </div>
        <div v-else class="space-y-3">
          <div v-for="offer in offers.buyer_offers" :key="offer.id" class="card p-4">
            <div class="flex justify-between items-start mb-2">
              <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ offer.listing?.title }}</p>
              <span class="badge" :class="offerBadge(offer.status)">{{ offer.status }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="price text-lg font-bold" style="color: var(--primary);">£{{ offer.amount }}</span>
              <span v-if="offer.counter_amount" style="color: var(--text-secondary);" class="text-sm">
                → Counter: <span class="price font-bold" style="color: var(--accent);">£{{ offer.counter_amount }}</span>
              </span>
            </div>
            <p v-if="offer.note" class="text-xs mt-1" style="color: var(--text-tertiary);">{{ offer.note }}</p>
          </div>
        </div>
      </div>

      <!-- Offers received -->
      <div>
        <p class="section-label mb-3">Offers on my listings</p>
        <div v-if="!offers.seller_offers?.length" class="empty-state card py-8">
          <p class="text-sm">No offers received yet</p>
        </div>
        <div v-else class="space-y-3">
          <div v-for="offer in offers.seller_offers" :key="offer.id" class="card p-4">
            <div class="flex justify-between items-start mb-2">
              <div>
                <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ offer.listing?.title }}</p>
                <p class="text-xs" style="color: var(--text-tertiary);">From: {{ offer.buyer?.name }}</p>
              </div>
              <span class="badge" :class="offerBadge(offer.status)">{{ offer.status }}</span>
            </div>
            <div class="flex items-center gap-3 mb-3">
              <span class="price text-lg font-bold" style="color: var(--primary);">£{{ offer.amount }}</span>
            </div>
            <p v-if="offer.note" class="text-xs mb-3" style="color: var(--text-secondary);">{{ offer.note }}</p>

            <div v-if="offer.status === 'pending'" class="flex gap-2">
              <button @click="respond(offer, 'accept')" class="btn btn-sm flex-1" style="background: var(--secondary-light); color: #059669;">
                Accept
              </button>
              <button @click="showCounter(offer)" class="btn btn-sm flex-1 btn-secondary">Counter</button>
              <button @click="respond(offer, 'reject')" class="btn btn-sm btn-danger btn-sm">Reject</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Counter modal -->
    <div v-if="counterModal" class="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" style="background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);">
      <div class="card p-6 w-full max-w-sm animate-fade-up">
        <h3 class="font-bold mb-4" style="color: var(--text-primary);">Counter offer</h3>
        <input v-model="counterAmount" type="number" step="0.01" placeholder="Counter amount (£)" class="input mb-3" />
        <textarea v-model="counterNote" class="input resize-none mb-4" rows="2" placeholder="Optional note..."></textarea>
        <div class="flex gap-3">
          <button @click="counterModal = null" class="btn btn-secondary flex-1">Cancel</button>
          <button @click="submitCounter" class="btn btn-primary flex-1">Send counter</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/api/axios'

const offers = ref({ buyer_offers: [], seller_offers: [] })
const loading = ref(true)
const counterModal = ref(null)
const counterAmount = ref('')
const counterNote = ref('')
const toast = ref(null)

function offerBadge(s) {
  return { pending: 'badge-primary', accepted: 'badge-success', rejected: 'badge-danger', countered: 'badge-warning' }[s] || 'badge-gray'
}

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

async function fetchOffers() {
  try {
    const res = await api.get('/offers')
    offers.value = res.data
  } finally {
    loading.value = false
  }
}

async function respond(offer, action) {
  try {
    await api.put(`/offers/${offer.id}`, { action })
    await fetchOffers()
    showToast(action === 'accept' ? 'Offer accepted!' : 'Offer rejected')
  } catch (e) {
    showToast(e.response?.data?.message || 'Action failed')
  }
}

function showCounter(offer) {
  counterModal.value = offer
  counterAmount.value = ''
  counterNote.value = ''
}

async function submitCounter() {
  if (!counterAmount.value) return
  try {
    await api.put(`/offers/${counterModal.value.id}`, {
      action: 'counter',
      counter_amount: counterAmount.value,
      note: counterNote.value,
    })
    counterModal.value = null
    await fetchOffers()
    showToast('Counter offer sent!')
  } catch (e) {
    showToast('Failed to send counter offer')
  }
}

onMounted(fetchOffers)
</script>
