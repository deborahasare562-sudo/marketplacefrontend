<template>
  <div class="page max-w-2xl">
    <div v-if="loading" class="space-y-4">
      <div class="skeleton h-32 rounded-2xl"></div>
      <div class="skeleton h-64 rounded-2xl"></div>
    </div>

    <div v-else class="animate-fade-up space-y-6">
      <!-- Profile card -->
      <div class="card p-6">
        <div class="flex items-center gap-4 mb-6">
          <div class="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white" style="background: linear-gradient(135deg, #6366F1, #8B5CF6);">
            {{ profile?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <div>
            <h1 class="text-xl font-bold" style="color: var(--text-primary);">{{ profile?.name }}</h1>
            <p class="text-sm" style="color: var(--text-secondary);">{{ profile?.email }}</p>
            <div class="flex gap-2 mt-1">
              <span class="badge badge-primary">{{ profile?.listings_count }} listings</span>
            </div>
          </div>
        </div>

        <!-- Edit form -->
        <div v-if="editing" class="space-y-4 animate-fade-in">
          <div>
            <label class="section-label mb-2 block">Name</label>
            <input v-model="editForm.name" class="input" />
          </div>
          <div class="divider"></div>
          <p class="font-semibold text-sm" style="color: var(--text-primary);">Change password</p>
          <div>
            <label class="section-label mb-2 block">Current password</label>
            <input v-model="editForm.current_password" type="password" class="input" placeholder="••••••••" />
          </div>
          <div>
            <label class="section-label mb-2 block">New password</label>
            <input v-model="editForm.password" type="password" class="input" placeholder="••••••••" />
          </div>
          <div>
            <label class="section-label mb-2 block">Confirm new password</label>
            <input v-model="editForm.password_confirmation" type="password" class="input" placeholder="••••••••" />
          </div>
          <div v-if="updateError" class="badge badge-danger p-3 rounded-xl text-sm w-full justify-start">{{ updateError }}</div>
          <div class="flex gap-3">
            <button @click="editing = false" class="btn btn-secondary flex-1">Cancel</button>
            <button @click="saveProfile" :disabled="saving" class="btn btn-primary flex-1">
              <span v-if="saving" class="spinner w-4 h-4"></span>
              <span v-else>Save changes</span>
            </button>
          </div>
        </div>

        <button v-else @click="editing = true" class="btn btn-secondary btn-sm">Edit profile</button>
      </div>

      <!-- Listings -->
      <div>
        <h2 class="text-lg font-bold mb-4" style="color: var(--text-primary);">My listings</h2>

        <div v-if="!listings?.length" class="empty-state card">
          <div class="text-5xl mb-3">📦</div>
          <p class="font-semibold mb-2" style="color: var(--text-primary);">No listings yet</p>
          <RouterLink to="/listings/create" class="btn btn-primary btn-sm">Post your first listing</RouterLink>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="listing in listings"
            :key="listing.id"
            class="card p-4 flex gap-4 items-center"
          >
            <div class="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0" style="background: var(--surface-secondary);">
              <img
                v-if="listing.images?.length"
                :src="`http://127.0.0.1:8000/storage/${listing.images[0].path}`"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-2xl">📷</div>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-sm truncate" style="color: var(--text-primary);">{{ listing.title }}</p>
              <p class="price text-sm font-bold mt-0.5" style="color: var(--primary);">£{{ listing.price }}</p>
            </div>
            <div class="flex flex-col items-end gap-2">
              <span class="badge text-xs" :class="statusBadge(listing.status)">{{ listing.status }}</span>
              <button v-if="listing.status === 'reserved'" @click="markSold(listing)" class="btn btn-sm btn-secondary text-xs">Mark sold</button>
            </div>
          </div>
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

const profile = ref(null)
const listings = ref([])
const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const updateError = ref(null)
const toast = ref(null)

const editForm = ref({ name: '', current_password: '', password: '', password_confirmation: '' })

function statusBadge(s) {
  return { available: 'badge-success', reserved: 'badge-warning', sold: 'badge-gray', pending: 'badge-primary', rejected: 'badge-danger' }[s] || 'badge-gray'
}

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

async function fetchProfile() {
  try {
    const res = await api.get('/profile')
    profile.value = res.data.user
    listings.value = res.data.listings
    editForm.value.name = profile.value.name
  } finally {
    loading.value = false
  }
}

async function saveProfile() {
  saving.value = true
  updateError.value = null
  try {
    const payload = {}
    if (editForm.value.name !== profile.value.name) payload.name = editForm.value.name
    if (editForm.value.password) {
      payload.current_password = editForm.value.current_password
      payload.password = editForm.value.password
      payload.password_confirmation = editForm.value.password_confirmation
    }
    await api.put('/profile', payload)
    await fetchProfile()
    editing.value = false
    showToast('Profile updated!')
  } catch (e) {
    updateError.value = e.response?.data?.message || 'Update failed'
  } finally {
    saving.value = false
  }
}

async function markSold(listing) {
  try {
    await api.put(`/listings/${listing.id}`, { status: 'sold' })
    listing.status = 'sold'
    showToast('Listing marked as sold!')
  } catch (e) {
    showToast('Failed to update listing')
  }
}

onMounted(fetchProfile)
</script>
