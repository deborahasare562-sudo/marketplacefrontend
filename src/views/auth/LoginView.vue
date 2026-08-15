<template>
  <div class="min-h-screen flex items-center justify-center px-4" style="background: var(--bg);">
    <div class="w-full max-w-md animate-fade-up">
      <!-- Logo -->
      <div class="flex flex-col items-center mb-8">
        <div class="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style="background: linear-gradient(135deg, #6366F1, #8B5CF6); box-shadow: 0 8px 24px rgba(99,102,241,0.35);">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="white" stroke-width="2" stroke-linejoin="round"/>
            <path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Welcome back</h1>
        <p class="text-sm mt-1" style="color: var(--text-secondary);">Sign in to UWS Marketplace</p>
      </div>

      <div class="card p-8">
        <div v-if="error" class="flex items-center gap-2 p-3 rounded-xl mb-6 text-sm" style="background: var(--danger-light); color: var(--danger);">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z"/></svg>
          {{ error }}
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="section-label mb-2 block">Email</label>
            <input v-model="form.email" type="email" placeholder="you@uws.ac.uk" required class="input" />
          </div>
          <div>
            <label class="section-label mb-2 block">Password</label>
            <input v-model="form.password" type="password" placeholder="••••••••" required class="input" />
          </div>
          <button type="submit" :disabled="loading" class="btn btn-primary btn-lg w-full mt-2">
            <span v-if="loading" class="spinner"></span>
            <span v-else>Sign in</span>
          </button>
        </form>

        <p class="text-sm text-center mt-6" style="color: var(--text-secondary);">
          No account?
          <RouterLink to="/register" class="font-semibold" style="color: var(--primary);">Create one</RouterLink>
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
const form = ref({ email: '', password: '' })
const loading = ref(false)
const error = ref(null)

async function handleLogin() {
  loading.value = true
  error.value = null
  try {
    await auth.login(form.value.email, form.value.password)
    router.push(auth.isAdmin ? '/admin' : '/')
  } catch (e) {
    error.value = e.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>
