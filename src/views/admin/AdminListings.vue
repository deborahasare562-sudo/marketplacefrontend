<template>
  <div class="page max-w-4xl">
    <div class="flex items-center gap-3 mb-6 animate-fade-up">
      <RouterLink to="/admin" class="btn btn-ghost btn-sm p-2">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </RouterLink>
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Listing moderation</h1>
    </div>

    <!-- Filter -->
    <div class="flex gap-2 mb-6 overflow-x-auto animate-fade-up stagger-1">
      <button v-for="s in statuses" :key="s.value" @click="selectedStatus = s.value; fetchListings()" class="btn btn-sm flex-shrink-0"
        :style="selectedStatus === s.value ? 'background: var(--primary); color: white;' : 'background: var(--surface); color: var(--text-secondary); border: 1.5px solid var(--border);'">
        {{ s.label }}
      </button>
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="skeleton h-24 rounded-2xl"></div>
    </div>

    <div v-else-if="!listings.length" class="empty-state card">
      <p class="text-5xl mb-3"></p>
      <p class="font-semibold" style="color: var(--text-primary);">No listings here</p>
    </div>

    <div v-else class="space-y-3 animate-fade-up">
      <div v-for="listing in listings" :key="listing.id" class="card p-4">
        <div class="flex gap-4">
          <div class="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0" style="background: var(--surface-secondary);">
            <img v-if="listing.images?.length" :src="`http://127.0.0.1:8000/storage/${listing.images[0].path}`" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center text-2xl">📷</div>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ listing.title }}</p>
              <span class="badge flex-shrink-0" :class="statusBadge(listing.status)">{{ listing.status }}</span>
            </div>
            <p class="text-xs mt-0.5" style="color: var(--text-tertiary);">By {{ listing.user?.name }} · {{ listing.category?.name }}</p>
            <div class="flex items-center gap-3 mt-2">
              <span class="price text-sm font-bold" style="color: var(--primary);">£{{ listing.price }}</span>
              <div v-if="listing.status === 'pending'" class="flex gap-2">
                <button @click="approve(listing)" class="btn btn-sm" style="background: var(--secondary-light); color: #059669;">Approve</button>
                <button @click="rejectTarget = listing; rejectNote = ''" class="btn btn-sm btn-danger">Reject</button>
              </div>
            </div>
          </div>
        </div>
        <div v-if="listing.rejection_note" class="mt-3 p-2 rounded-lg text-xs" style="background: var(--danger-light); color: var(--danger);">
          Rejection note: {{ listing.rejection_note }}
        </div>
      </div>
    </div>

    <!-- Reject modal -->
    <div v-if="rejectTarget" class="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" style="background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);">
      <div class="card p-6 w-full max-w-sm animate-fade-up">
        <h3 class="font-bold mb-4" style="color: var(--text-primary);">Reject listing</h3>
        <textarea v-model="rejectNote" class="input resize-none mb-4" rows="3" placeholder="Reason for rejection (required)..."></textarea>
        <div class="flex gap-3">
          <button @click="rejectTarget = null" class="btn btn-secondary flex-1">Cancel</button>
          <button @click="reject" :disabled="!rejectNote.trim()" class="btn btn-danger flex-1">Reject</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/api/axios'

const listings = ref([])
const loading = ref(true)
const selectedStatus = ref('pending')
const rejectTarget = ref(null)
const rejectNote = ref('')
const toast = ref(null)

const statuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'available', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: '', label: 'All' },
]

function statusBadge(s) {
  return { available: 'badge-success', reserved: 'badge-warning', sold: 'badge-gray', pending: 'badge-primary', rejected: 'badge-danger' }[s] || 'badge-gray'
}

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

async function fetchListings() {
  loading.value = true
  try {
    const params = selectedStatus.value ? { status: selectedStatus.value } : {}
    const res = await api.get('/admin/listings', { params })
    listings.value = res.data.data
  } finally {
    loading.value = false
  }
}

async function approve(listing) {
  try {
    await api.put(`/admin/listings/${listing.id}/approve`)
    listing.status = 'available'
    showToast('Listing approved!')
  } catch (e) {
    showToast('Failed to approve listing')
  }
}

async function reject() {
  try {
    await api.put(`/admin/listings/${rejectTarget.value.id}/reject`, { rejection_note: rejectNote.value })
    rejectTarget.value.status = 'rejected'
    rejectTarget.value.rejection_note = rejectNote.value
    rejectTarget.value = null
    showToast('Listing rejected')
  } catch (e) {
    showToast('Failed to reject listing')
  }
}

onMounted(fetchListings)
</script>
