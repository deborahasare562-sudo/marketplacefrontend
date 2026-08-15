<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-8" style="background: var(--bg);">
    <div class="w-full max-w-md animate-fade-up">
      <div class="flex flex-col items-center mb-8">
        <div class="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style="background: linear-gradient(135deg, #6366F1, #8B5CF6); box-shadow: 0 8px 24px rgba(99,102,241,0.35);">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="white" stroke-width="2" stroke-linejoin="round"/>
            <path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Create account</h1>
        <p class="text-sm mt-1" style="color: var(--text-secondary);">UWS email required</p>
      </div>

      <div class="card p-8">
        <div v-if="errors.general" class="flex items-center gap-2 p-3 rounded-xl mb-6 text-sm" style="background: var(--danger-light); color: var(--danger);">
          {{ errors.general }}
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="section-label mb-2 block">Full name</label>
            <input v-model="form.name" type="text" placeholder="John Smith" required class="input" />
            <p v-if="errors.name" class="text-xs mt-1" style="color: var(--danger);">{{ errors.name[0] }}</p>
          </div>

          <div>
            <label class="section-label mb-2 block">UWS email</label>
            <input v-model="form.email" type="email" placeholder="you@uws.ac.uk" required class="input" />
            <p v-if="errors.email" class="text-xs mt-1" style="color: var(--danger);">{{ errors.email[0] }}</p>
          </div>

          <div>
            <label class="section-label mb-2 block">Your campus</label>
            <select v-model="form.campus" required class="input">
              <option value="">Select your campus</option>
              <option value="Paisley">Paisley</option>
              <option value="Lanarkshire">Lanarkshire</option>
              <option value="Ayr">Ayr</option>
              <option value="Dumfries">Dumfries</option>
              <option value="London">London</option>
            </select>
            <p v-if="errors.campus" class="text-xs mt-1" style="color: var(--danger);">{{ errors.campus[0] }}</p>
          </div>

          <div>
            <label class="section-label mb-2 block">Password</label>
            <input v-model="form.password" type="password" placeholder="••••••••" required class="input" />
            <p v-if="errors.password" class="text-xs mt-1" style="color: var(--danger);">{{ errors.password[0] }}</p>
          </div>

          <div>
            <label class="section-label mb-2 block">Confirm password</label>
            <input v-model="form.password_confirmation" type="password" placeholder="••••••••" required class="input" />
          </div>

          <button type="submit" :disabled="loading" class="btn btn-primary btn-lg w-full mt-2">
            <span v-if="loading" class="spinner"></span>
            <span v-else>Create account</span>
          </button>
        </form>

        <p class="text-sm text-center mt-6" style="color: var(--text-secondary);">
          Already registered?
          <RouterLink to="/login" class="font-semibold" style="color: var(--primary);">Sign in</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = ref({
  name: '',
  email: '',
  campus: '',
  password: '',
  password_confirmation: '',
})
const loading = ref(false)
const errors = ref({})

async function handleRegister() {
  loading.value = true
  errors.value = {}
  try {
    await auth.register(
      form.value.name,
      form.value.email,
      form.value.password,
      form.value.password_confirmation,
      form.value.campus,
    )
    router.push('/')
  } catch (e) {
    if (e.response?.data?.errors) errors.value = e.response.data.errors
    else errors.value.general = e.response?.data?.message || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>
