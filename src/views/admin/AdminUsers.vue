<template>
  <div class="page max-w-4xl">
    <div class="flex items-center gap-3 mb-6 animate-fade-up">
      <RouterLink to="/admin" class="btn btn-ghost btn-sm p-2">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </RouterLink>
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Users</h1>
    </div>

    <div class="mb-6 animate-fade-up stagger-1">
      <input v-model="search" @input="fetchUsers" class="input" placeholder="Search by name or email..." />
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="skeleton h-20 rounded-2xl"></div>
    </div>

    <div v-else class="space-y-3 animate-fade-up">
      <div v-for="user in users" :key="user.id" class="card p-4 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style="background: linear-gradient(135deg, #6366F1, #8B5CF6);">
          {{ user.name?.charAt(0)?.toUpperCase() }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ user.name }}</p>
          <p class="text-xs" style="color: var(--text-tertiary);">{{ user.email }}</p>
          <div class="flex gap-2 mt-1">
            <span class="badge badge-gray text-xs">{{ user.listings_count }} listings</span>
            <span v-if="user.suspended_at" class="badge badge-danger text-xs">Suspended</span>
            <span v-if="user.role === 'administrator'" class="badge badge-primary text-xs">Admin</span>
          </div>
        </div>
        <div v-if="user.role !== 'administrator'">
          <button v-if="!user.suspended_at" @click="suspend(user)" class="btn btn-sm btn-danger">Suspend</button>
          <button v-else @click="reinstate(user)" class="btn btn-sm" style="background: var(--secondary-light); color: #059669;">Reinstate</button>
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

const users = ref([])
const loading = ref(true)
const search = ref('')
const toast = ref(null)

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

async function fetchUsers() {
  loading.value = true
  try {
    const params = search.value ? { search: search.value } : {}
    const res = await api.get('/admin/users', { params })
    users.value = res.data.data
  } finally {
    loading.value = false
  }
}

async function suspend(user) {
  try {
    await api.put(`/admin/users/${user.id}`, { action: 'suspend' })
    user.suspended_at = new Date().toISOString()
    showToast(`${user.name} suspended`)
  } catch (e) {
    showToast(e.response?.data?.message || 'Failed')
  }
}

async function reinstate(user) {
  try {
    await api.put(`/admin/users/${user.id}`, { action: 'reinstate' })
    user.suspended_at = null
    showToast(`${user.name} reinstated`)
  } catch (e) {
    showToast('Failed to reinstate')
  }
}

onMounted(fetchUsers)
</script>
