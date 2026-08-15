<template>
  <div class="page max-w-2xl">
    <div class="flex items-center gap-3 mb-6 animate-fade-up">
      <RouterLink to="/admin" class="btn btn-ghost btn-sm p-2">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </RouterLink>
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Locations</h1>
    </div>

    <!-- Add new -->
    <div class="card p-5 mb-6 animate-fade-up stagger-1">
      <p class="font-semibold mb-3" style="color: var(--text-primary);">Add location</p>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <input v-model="newName" class="input" placeholder="Location name" />
        <input v-model="newCampus" class="input" placeholder="Campus (e.g. Paisley)" />
      </div>
      <button @click="addLocation" :disabled="!newName.trim() || !newCampus.trim()" class="btn btn-primary">Add location</button>
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 6" :key="i" class="skeleton h-16 rounded-2xl"></div>
    </div>

    <div v-else>
      <div v-for="(locs, campus) in locations" :key="campus" class="mb-6 animate-fade-up">
        <p class="section-label mb-3">{{ campus }} Campus</p>
        <div class="space-y-2">
          <div v-for="loc in locs" :key="loc.id" class="card p-4 flex items-center gap-3">
            <div class="flex-1">
              <p class="font-medium text-sm" style="color: var(--text-primary);">{{ loc.name }}</p>
              <span class="badge text-xs" :class="loc.active ? 'badge-success' : 'badge-danger'">{{ loc.active ? 'Active' : 'Inactive' }}</span>
            </div>
            <div class="flex gap-2">
              <button @click="toggleActive(loc)" class="btn btn-sm btn-secondary">{{ loc.active ? 'Disable' : 'Enable' }}</button>
              <button @click="deleteLocation(loc)" class="btn btn-sm btn-danger">Delete</button>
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

const locations = ref({})
const loading = ref(true)
const newName = ref('')
const newCampus = ref('')
const toast = ref(null)

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

async function fetchLocations() {
  loading.value = true
  try {
    const res = await api.get('/admin/locations')
    locations.value = res.data.locations
  } finally {
    loading.value = false
  }
}

async function addLocation() {
  try {
    await api.post('/admin/locations', { name: newName.value, campus: newCampus.value })
    newName.value = ''
    newCampus.value = ''
    await fetchLocations()
    showToast('Location added!')
  } catch (e) {
    showToast('Failed to add location')
  }
}

async function toggleActive(loc) {
  try {
    await api.put(`/admin/locations/${loc.id}`, { active: !loc.active })
    loc.active = !loc.active
    showToast(`Location ${loc.active ? 'enabled' : 'disabled'}`)
  } catch (e) {
    showToast('Failed to update location')
  }
}

async function deleteLocation(loc) {
  try {
    await api.delete(`/admin/locations/${loc.id}`)
    await fetchLocations()
    showToast('Location deleted')
  } catch (e) {
    showToast(e.response?.data?.message || 'Failed to delete')
  }
}

onMounted(fetchLocations)
</script>
