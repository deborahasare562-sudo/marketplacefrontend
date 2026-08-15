<template>
  <div class="page max-w-2xl">
    <div class="flex items-center gap-3 mb-6 animate-fade-up">
      <RouterLink to="/admin" class="btn btn-ghost btn-sm p-2">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </RouterLink>
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Categories</h1>
    </div>

    <!-- Add new -->
    <div class="card p-5 mb-6 animate-fade-up stagger-1">
      <p class="font-semibold mb-3" style="color: var(--text-primary);">Add category</p>
      <div class="flex gap-3">
        <input v-model="newName" class="input flex-1" placeholder="Category name" />
        <button @click="addCategory" :disabled="!newName.trim()" class="btn btn-primary">Add</button>
      </div>
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 6" :key="i" class="skeleton h-16 rounded-2xl"></div>
    </div>

    <div v-else class="space-y-2 animate-fade-up">
      <div v-for="cat in categories" :key="cat.id" class="card p-4 flex items-center gap-3">
        <div class="flex-1">
          <input v-if="editing === cat.id" v-model="editName" class="input text-sm" />
          <p v-else class="font-medium text-sm" style="color: var(--text-primary);">{{ cat.name }}</p>
          <p class="text-xs mt-0.5" style="color: var(--text-tertiary);">{{ cat.listings_count }} listings</p>
        </div>
        <div class="flex gap-2">
          <template v-if="editing === cat.id">
            <button @click="saveCategory(cat)" class="btn btn-sm btn-primary">Save</button>
            <button @click="editing = null" class="btn btn-sm btn-secondary">Cancel</button>
          </template>
          <template v-else>
            <button @click="startEdit(cat)" class="btn btn-sm btn-secondary">Edit</button>
            <button @click="deleteCategory(cat)" :disabled="cat.listings_count > 0" class="btn btn-sm btn-danger" :title="cat.listings_count > 0 ? 'Has listings' : ''">Delete</button>
          </template>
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

const categories = ref([])
const loading = ref(true)
const newName = ref('')
const editing = ref(null)
const editName = ref('')
const toast = ref(null)

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value = null, 3000) }

async function fetchCategories() {
  loading.value = true
  try {
    const res = await api.get('/admin/categories')
    categories.value = res.data.categories
  } finally {
    loading.value = false
  }
}

async function addCategory() {
  try {
    await api.post('/admin/categories', { name: newName.value })
    newName.value = ''
    await fetchCategories()
    showToast('Category added!')
  } catch (e) {
    showToast(e.response?.data?.message || 'Failed')
  }
}

function startEdit(cat) { editing.value = cat.id; editName.value = cat.name }

async function saveCategory(cat) {
  try {
    await api.put(`/admin/categories/${cat.id}`, { name: editName.value })
    cat.name = editName.value
    editing.value = null
    showToast('Category updated!')
  } catch (e) {
    showToast('Failed to update')
  }
}

async function deleteCategory(cat) {
  try {
    await api.delete(`/admin/categories/${cat.id}`)
    categories.value = categories.value.filter(c => c.id !== cat.id)
    showToast('Category deleted')
  } catch (e) {
    showToast(e.response?.data?.message || 'Failed to delete')
  }
}

onMounted(fetchCategories)
</script>
