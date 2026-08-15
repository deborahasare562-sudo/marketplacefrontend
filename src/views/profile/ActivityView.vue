<template>
  <div class="page max-w-2xl">
    <h1 class="text-2xl font-bold mb-2 animate-fade-up" style="color: var(--text-primary);">My Activity</h1>
    <p class="text-sm mb-6 animate-fade-up" style="color: var(--text-secondary);">Track your listings, offers and purchases</p>

    <!-- Tabs with badges -->
    <div class="flex gap-2 mb-6 animate-fade-up stagger-1">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        class="btn btn-sm relative"
        :style="activeTab === tab.key
          ? 'background: var(--primary); color: white;'
          : 'background: var(--surface); color: var(--text-secondary); border: 1.5px solid var(--border);'"
      >
        {{ tab.label }}
        <span
          v-if="tab.badge > 0"
          class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-white flex items-center justify-center"
          style="background: var(--danger); font-size: 9px; font-weight: 700; min-width: 16px;"
        >
          {{ tab.badge > 9 ? '9+' : tab.badge }}
        </span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-3">
      <div v-for="i in 4" :key="i" class="skeleton h-24 rounded-2xl"></div>
    </div>

    <!-- My Listings (Seller view) -->
    <div v-else-if="activeTab === 'listings'" class="space-y-3 animate-fade-up">
      <div v-if="!listings.length" class="empty-state card">
        <div class="text-5xl mb-3">📦</div>
        <p class="font-semibold mb-2" style="color: var(--text-primary);">No listings yet</p>
        <p class="text-sm mb-4">Post something to start selling</p>
        <RouterLink to="/listings/create" class="btn btn-primary btn-sm">Post a listing</RouterLink>
      </div>

      <div v-for="listing in listings" :key="listing.id" class="card overflow-hidden">
        <div class="flex gap-4 p-4">
          <div class="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0" style="background: var(--surface-secondary);">
            <img
              v-if="listing.images?.length"
              :src="'http://127.0.0.1:8000/storage/' + listing.images[0].path"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center text-2xl">📷</div>
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ listing.title }}</p>
              <span class="badge flex-shrink-0 text-xs" :class="statusBadge(listing.status)">
                {{ statusLabel(listing.status) }}
              </span>
            </div>
            <p class="price text-base font-bold mt-1" style="color: var(--primary);">£{{ listing.price }}</p>
            <p class="text-xs mt-0.5" style="color: var(--text-tertiary);">
              {{ listing.location?.name }}, {{ listing.location?.campus }}
            </p>
          </div>
        </div>

        <div class="px-4 pb-4">
          <!-- Pending moderation -->
          <div v-if="listing.status === 'pending'" class="flex items-center gap-2 p-3 rounded-xl text-sm" style="background: var(--primary-light); color: var(--primary);">
            <div class="spinner w-4 h-4" style="border-top-color: var(--primary);"></div>
            Waiting for admin approval
          </div>

          <!-- Rejected — highlighted -->
          <div v-else-if="listing.status === 'rejected'" class="p-3 rounded-xl text-sm" style="background: var(--danger-light); color: var(--danger); border: 1px solid var(--danger);">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-base">❌</span>
              <p class="font-bold">Listing rejected</p>
            </div>
            <p v-if="listing.rejection_note" class="text-xs opacity-80">Reason: {{ listing.rejection_note }}</p>
          </div>

          <!-- Available — show offers received with badges -->
          <div v-else-if="listing.status === 'available'">
            <div v-if="listingOffers(listing.id).length" class="space-y-2">
              <div class="flex items-center gap-2 mb-2">
                <p class="section-label">Offers received</p>
                <span
                  v-if="pendingOffersForListing(listing.id) > 0"
                  class="badge text-xs"
                  style="background: var(--danger); color: white; font-size: 10px;"
                >
                  {{ pendingOffersForListing(listing.id) }} new
                </span>
              </div>
              <div
                v-for="offer in listingOffers(listing.id)"
                :key="offer.id"
                class="flex items-center justify-between p-3 rounded-xl"
                :style="offer.status === 'pending'
                  ? 'background: var(--primary-light); border: 1px solid var(--primary);'
                  : 'background: var(--surface-secondary);'"
              >
                <div>
                  <div class="flex items-center gap-2">
                    <p class="text-sm font-semibold" style="color: var(--text-primary);">{{ offer.buyer?.name }}</p>
                    <span v-if="offer.status === 'pending'" class="badge text-xs" style="background: var(--primary); color: white; font-size: 9px;">New</span>
                  </div>
                  <p class="price text-sm font-bold" style="color: var(--accent);">£{{ offer.amount }}</p>
                  <p v-if="offer.note" class="text-xs mt-0.5" style="color: var(--text-tertiary);">{{ offer.note }}</p>
                </div>
                <div class="flex flex-col gap-2 items-end">
                  <span class="badge text-xs" :class="offerBadge(offer.status)">{{ offer.status }}</span>
                  <div v-if="offer.status === 'pending'" class="flex gap-1">
                    <button @click="respondOffer(offer, 'accept')" class="btn btn-sm" style="background: var(--secondary-light); color: #059669; padding: 4px 10px;">✓</button>
                    <button @click="showCounter(offer)" class="btn btn-sm btn-secondary" style="padding: 4px 10px;">↩</button>
                    <button @click="respondOffer(offer, 'reject')" class="btn btn-sm btn-danger" style="padding: 4px 10px;">✕</button>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-sm p-3 rounded-xl" style="color: var(--text-tertiary); background: var(--surface-secondary);">
              No offers yet — share your listing to get offers
            </div>
          </div>

          <!-- Reserved -->
          <div v-else-if="listing.status === 'reserved'" class="flex items-center justify-between p-3 rounded-xl" style="background: var(--accent-light); border: 1px solid var(--accent);">
            <div>
              <div class="flex items-center gap-2 mb-0.5">
                <span class="text-base">🤝</span>
                <p class="text-sm font-bold" style="color: #D97706;">Offer accepted — meetup pending</p>
              </div>
              <p class="text-xs" style="color: #92400E;">📍 {{ listing.location?.name }}, {{ listing.location?.campus }}</p>
            </div>
            <button @click="markSold(listing)" class="btn btn-sm flex-shrink-0" style="background: #D97706; color: white;">Mark sold</button>
          </div>

          <!-- Sold -->
          <div v-else-if="listing.status === 'sold'" class="flex items-center gap-2 p-3 rounded-xl text-sm" style="background: var(--secondary-light); color: #059669;">
            ✅ Sold successfully
          </div>
        </div>
      </div>
    </div>

    <!-- My Offers (Buyer view) -->
    <div v-else-if="activeTab === 'offers'" class="space-y-3 animate-fade-up">
      <div v-if="!buyerOffers.length" class="empty-state card">
        <div class="text-5xl mb-3">🏷️</div>
        <p class="font-semibold mb-2" style="color: var(--text-primary);">No offers made yet</p>
        <p class="text-sm mb-4">Browse listings and make your first offer</p>
        <RouterLink to="/" class="btn btn-primary btn-sm">Browse listings</RouterLink>
      </div>

      <div
        v-for="offer in buyerOffers"
        :key="offer.id"
        class="card p-4"
        :style="(offer.status === 'countered' || offer.status === 'accepted')
          ? 'border: 1.5px solid var(--primary);'
          : ''"
      >
        <!-- New activity indicator -->
        <div
          v-if="offer.status === 'countered'"
          class="flex items-center gap-2 px-3 py-2 rounded-xl mb-3 text-xs font-semibold"
          style="background: var(--accent-light); color: #D97706;"
        >
          🔔 Seller sent a counter offer — review and decide
        </div>
        <div
          v-else-if="offer.status === 'accepted'"
          class="flex items-center gap-2 px-3 py-2 rounded-xl mb-3 text-xs font-semibold"
          style="background: var(--secondary-light); color: #059669;"
        >
          🎉 Your offer was accepted — arrange meetup!
        </div>
        <div
          v-else-if="offer.status === 'rejected'"
          class="flex items-center gap-2 px-3 py-2 rounded-xl mb-3 text-xs font-semibold"
          style="background: var(--danger-light); color: var(--danger);"
        >
          ❌ Your offer was rejected
        </div>

        <div class="flex gap-4">
          <div class="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0" style="background: var(--surface-secondary);">
            <img
              v-if="offer.listing?.images?.length"
              :src="'http://127.0.0.1:8000/storage/' + offer.listing.images[0].path"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center text-xl">📷</div>
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ offer.listing?.title }}</p>
              <span class="badge text-xs flex-shrink-0" :class="offerBadge(offer.status)">{{ offer.status }}</span>
            </div>

            <div class="flex items-center gap-2 mt-1 flex-wrap">
              <span class="text-xs" style="color: var(--text-tertiary);">Your offer:</span>
              <span class="price text-sm font-bold" style="color: var(--primary);">£{{ offer.amount }}</span>
              <span class="text-xs" style="color: var(--text-tertiary);">Listed at:</span>
              <span class="price text-sm" style="color: var(--text-secondary);">£{{ offer.listing?.price }}</span>
            </div>

            <p v-if="offer.note && offer.status !== 'countered'" class="text-xs mt-1" style="color: var(--text-tertiary);">{{ offer.note }}</p>

            <div class="mt-2">
              <div v-if="offer.status === 'pending'" class="flex items-center gap-1 text-xs" style="color: var(--primary);">
                <div class="spinner w-3 h-3" style="border-top-color: var(--primary);"></div>
                Waiting for seller response
              </div>
              <div v-else-if="offer.status === 'accepted'" class="text-xs p-2 rounded-lg" style="background: var(--secondary-light); color: #059669;">
                📍 Meet the seller at {{ offer.listing?.location?.name }}, {{ offer.listing?.location?.campus }}
              </div>
              <div v-else-if="offer.status === 'countered'" class="text-xs p-2 rounded-lg" style="background: var(--accent-light); color: #D97706;">
                Seller countered with <span class="price font-bold">£{{ offer.counter_amount }}</span>
                <p v-if="offer.note" class="mt-0.5 opacity-80">{{ offer.note }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Conversations tab -->
    <div v-else-if="activeTab === 'messages'" class="space-y-3 animate-fade-up">
      <div v-if="!conversations.length" class="empty-state card">
        <div class="text-5xl mb-3">💬</div>
        <p class="font-semibold mb-2" style="color: var(--text-primary);">No messages yet</p>
        <p class="text-sm">Message a seller to start a conversation</p>
      </div>

      <RouterLink
        v-for="conv in conversations"
        :key="conv.id"
        :to="'/conversations/' + conv.id"
        class="card p-4 flex gap-4 items-center block"
        :style="conv.unread_count > 0 ? 'border-color: var(--primary);' : ''"
      >
        <div class="relative">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold text-white flex-shrink-0" style="background: linear-gradient(135deg, #6366F1, #8B5CF6);">
            {{ otherUser(conv)?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <span
            v-if="conv.unread_count > 0"
            class="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center"
            style="background: var(--danger); font-size: 9px; font-weight: 700;"
          >
            {{ conv.unread_count }}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ otherUser(conv)?.name }}</p>
            <span v-if="conv.unread_count > 0" class="badge text-xs" style="background: var(--danger); color: white; font-size: 9px;">
              {{ conv.unread_count }} new
            </span>
          </div>
          <p class="text-xs truncate" style="color: var(--text-tertiary);">{{ conv.listing?.title }}</p>
          <p class="text-xs truncate mt-0.5" :style="conv.unread_count > 0 ? 'color: var(--text-primary); font-weight: 600;' : 'color: var(--text-secondary);'">
            {{ conv.messages?.[0]?.body || 'Start of conversation' }}
          </p>
        </div>
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="color: var(--text-tertiary); flex-shrink: 0;">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </RouterLink>
    </div>

    <!-- Counter modal -->
    <div v-if="counterTarget" class="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" style="background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);">
      <div class="card p-6 w-full max-w-sm animate-fade-up">
        <h3 class="font-bold mb-4" style="color: var(--text-primary);">Send counter offer</h3>
        <input v-model="counterAmount" type="number" step="0.01" placeholder="Counter amount (£)" class="input mb-3" />
        <textarea v-model="counterNote" class="input resize-none mb-4" rows="2" placeholder="Optional note..."></textarea>
        <div class="flex gap-3">
          <button @click="counterTarget = null" class="btn btn-secondary flex-1">Cancel</button>
          <button @click="submitCounter" class="btn btn-primary flex-1">Send</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import api from '@/api/axios'

const auth = useAuthStore()
const notifications = useNotificationStore()
const activeTab = ref('listings')
const loading = ref(true)
const listings = ref([])
const sellerOffers = ref([])
const buyerOffers = ref([])
const conversations = ref([])
const counterTarget = ref(null)
const counterAmount = ref('')
const counterNote = ref('')
const toast = ref(null)

let pollInterval = null

// Tab badges from notification store
const tabs = computed(() => [
  {
    key: 'listings',
    label: '📦 My listings',
    badge: notifications.counts.approved_listings + notifications.counts.rejected_listings,
  },
  {
    key: 'offers',
    label: '🏷️ My offers',
    badge: notifications.counts.pending_offers + notifications.counts.countered_offers + notifications.counts.accepted_offers,
  },
  {
    key: 'messages',
    label: '💬 Messages',
    badge: notifications.counts.unread_messages,
  },
])

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

function statusBadge(s) {
  return { available: 'badge-success', reserved: 'badge-warning', sold: 'badge-gray', pending: 'badge-primary', rejected: 'badge-danger' }[s] || 'badge-gray'
}

function statusLabel(s) {
  return { available: 'Live', reserved: 'Reserved', sold: 'Sold', pending: 'Pending review', rejected: 'Rejected' }[s] || s
}

function offerBadge(s) {
  return { pending: 'badge-primary', accepted: 'badge-success', rejected: 'badge-danger', countered: 'badge-warning' }[s] || 'badge-gray'
}

function listingOffers(listingId) {
  return sellerOffers.value.filter(o => o.listing_id === listingId)
}

function pendingOffersForListing(listingId) {
  return sellerOffers.value.filter(o => o.listing_id === listingId && o.status === 'pending').length
}

function otherUser(conv) {
  return conv.buyer?.id === auth.user?.id ? conv.seller : conv.buyer
}

async function fetchAll() {
  try {
    const [profileRes, offersRes, convRes] = await Promise.all([
      api.get('/profile'),
      api.get('/offers'),
      api.get('/conversations'),
    ])
    listings.value = profileRes.data.listings
    buyerOffers.value = offersRes.data.buyer_offers
    sellerOffers.value = offersRes.data.seller_offers

    // Add unread count to each conversation
    const convs = convRes.data.data
    conversations.value = convs.map(conv => {
      const unread = conv.messages?.filter(
        m => m.sender_id !== auth.user?.id && !m.read_at
      ).length || 0
      return { ...conv, unread_count: unread }
    })

    notifications.fetchCounts()
  } finally {
    loading.value = false
  }
}

async function respondOffer(offer, action) {
  try {
    await api.put('/offers/' + offer.id, { action })
    await fetchAll()
    showToast(action === 'accept' ? '✅ Offer accepted!' : '❌ Offer rejected')
  } catch (e) {
    showToast(e.response?.data?.message || 'Action failed')
  }
}

function showCounter(offer) {
  counterTarget.value = offer
  counterAmount.value = ''
  counterNote.value = ''
}

async function submitCounter() {
  if (!counterAmount.value) return
  try {
    await api.put('/offers/' + counterTarget.value.id, {
      action: 'counter',
      counter_amount: counterAmount.value,
      note: counterNote.value,
    })
    counterTarget.value = null
    await fetchAll()
    showToast('↩ Counter offer sent!')
  } catch (e) {
    showToast('Failed to send counter offer')
  }
}

async function markSold(listing) {
  try {
    await api.put('/listings/' + listing.id, { status: 'sold' })
    listing.status = 'sold'
    showToast('✅ Listing marked as sold!')
  } catch (e) {
    showToast('Failed to update listing')
  }
}

onMounted(() => {
  fetchAll()
  pollInterval = setInterval(fetchAll, 15000)
})

onUnmounted(() => {
  clearInterval(pollInterval)
})
</script>
