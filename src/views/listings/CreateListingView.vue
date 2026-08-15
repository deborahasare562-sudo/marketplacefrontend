<template>
  <div class="page max-w-2xl">
    <div class="animate-fade-up">
      <h1 class="text-2xl font-bold mb-1" style="color: var(--text-primary);">Post a listing</h1>
      <p class="text-sm mb-8" style="color: var(--text-secondary);">List an item for sale to fellow UWS students</p>

      <div v-if="error" class="badge badge-danger w-full justify-start mb-6 p-3 rounded-xl text-sm">{{ error }}</div>

      <form @submit.prevent="handleSubmit" class="space-y-6">

        <!-- Images -->
        <div class="card p-5">
          <p class="font-semibold mb-3" style="color: var(--text-primary);">Photos <span style="color: var(--text-tertiary);">(up to 5)</span></p>
          <div class="grid grid-cols-3 gap-3">
            <label
              v-for="i in 5"
              :key="i"
              class="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all"
              :style="previews[i-1] ? 'border: none; padding: 0; overflow: hidden;' : 'border-color: var(--border);'"
            >
              <img v-if="previews[i-1]" :src="previews[i-1]" class="w-full h-full object-cover rounded-xl" />
              <div v-else class="text-center">
                <div class="text-2xl mb-1">📷</div>
                <span class="text-xs" style="color: var(--text-tertiary);">Add photo</span>
              </div>
              <input type="file" accept="image/*" class="hidden" @change="(e) => handleImage(e, i-1)" />
            </label>
          </div>
          <p v-if="errors.images" class="text-xs mt-2" style="color: var(--danger);">{{ errors.images[0] }}</p>
        </div>

        <!-- Details -->
        <div class="card p-5 space-y-4">
          <p class="font-semibold" style="color: var(--text-primary);">Details</p>

          <div>
            <label class="section-label mb-2 block">Title</label>
            <input v-model="form.title" class="input" placeholder="e.g. Introduction to Computing Textbook" required />
            <p v-if="errors.title" class="text-xs mt-1" style="color: var(--danger);">{{ errors.title[0] }}</p>
          </div>

          <div>
            <label class="section-label mb-2 block">Description</label>
            <textarea v-model="form.description" class="input resize-none" rows="4" placeholder="Describe the item, its condition, and any relevant details..." required></textarea>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="section-label mb-2 block">Price (£)</label>
              <input v-model="form.price" type="number" step="0.01" min="0" class="input" placeholder="0.00" required />
            </div>
            <div>
              <label class="section-label mb-2 block">Condition</label>
              <select v-model="form.condition" class="input" required>
                <option value="">Select...</option>
                <option value="new">New</option>
                <option value="like_new">Like new</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
            </div>
          </div>

          <div>
            <label class="section-label mb-2 block">Category</label>
            <select v-model="form.category_id" class="input" required>
              <option value="">Select a category</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>

          <div>
            <label class="section-label mb-2 block">Meet-up location</label>
            <select v-model="form.location_id" class="input" required>
              <option value="">Select a location</option>
              <optgroup v-for="(locs, campus) in locations" :key="campus" :label="campus + ' Campus'">
                <option v-for="loc in locs" :key="loc.id" :value="loc.id">{{ loc.name }}</option>
              </optgroup>
            </select>
          </div>
        </div>

        <button type="submit" :disabled="loading" class="btn btn-primary btn-lg w-full">
          <span v-if="loading" class="spinner"></span>
          <span v-else>Post listing</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api/axios'

const router = useRouter()
const categories = ref([])
const locations = ref({})
const previews = ref([])
const imageFiles = ref([])
const loading = ref(false)
const error = ref(null)
const errors = ref({})

const form = ref({
  title: '', description: '', price: '', condition: '', category_id: '', location_id: ''
})

function handleImage(e, index) {
  const file = e.target.files[0]
  if (!file) return
  imageFiles.value[index] = file
  const reader = new FileReader()
  reader.onload = (ev) => { previews.value[index] = ev.target.result }
  reader.readAsDataURL(file)
}

async function handleSubmit() {
  loading.value = true
  error.value = null
  errors.value = {}
  try {
    const fd = new FormData()
    Object.entries(form.value).forEach(([k, v]) => fd.append(k, v))
    imageFiles.value.filter(Boolean).forEach((f, i) => fd.append(`images[${i}]`, f))

    await api.post('/listings', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    router.push('/profile')
  } catch (e) {
    if (e.response?.data?.errors) errors.value = e.response.data.errors
    else error.value = e.response?.data?.message || 'Failed to create listing'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const [catRes, locRes] = await Promise.all([api.get('/categories'), api.get('/locations')])
  categories.value = catRes.data.categories
  locations.value = locRes.data.locations
})
</script>
