<template>
  <div class="page max-w-2xl">
    <div class="flex items-center justify-between mb-6 animate-fade-up">
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">Messages</h1>
      <span
        v-if="totalUnread > 0"
        class="badge"
        style="background: var(--danger); color: white; font-size: 12px;"
      >
        {{ totalUnread }} unread
      </span>
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 4" :key="i" class="skeleton h-20 rounded-2xl"></div>
    </div>

    <div v-else-if="!conversations.length" class="empty-state card animate-fade-up">
      <div class="text-5xl mb-3">💬</div>
      <p class="font-semibold mb-2" style="color: var(--text-primary);">No messages yet</p>
      <p class="text-sm">Find a listing you like and message the seller</p>
    </div>

    <div v-else class="space-y-3 animate-fade-up">
      <RouterLink
        v-for="conv in sortedConversations"
        :key="conv.id"
        :to="'/conversations/' + conv.id"
        class="card p-4 flex gap-4 items-center block"
        :style="hasUnread(conv) ? 'border-color: var(--primary); border-width: 1.5px;' : ''"
      >
        <!-- Avatar with unread dot -->
        <div class="relative flex-shrink-0">
          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold text-white"
            style="background: linear-gradient(135deg, #6366F1, #8B5CF6);"
          >
            {{ otherUser(conv)?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <!-- Unread dot badge -->
          <span
            v-if="hasUnread(conv)"
            class="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 flex items-center justify-center"
            style="background: var(--danger); border-color: var(--surface);"
          ></span>
        </div>

        <!-- Content -->
        <div class="flex-1 min-w-0">
          <!-- Top row: name + time -->
          <div class="flex items-center justify-between gap-2 mb-0.5">
            <p
              class="text-sm truncate"
              :style="hasUnread(conv)
                ? 'color: var(--text-primary); font-weight: 700;'
                : 'color: var(--text-primary); font-weight: 600;'"
            >
              {{ otherUser(conv)?.name }}
            </p>
            <span
              class="text-xs flex-shrink-0"
              :style="hasUnread(conv) ? 'color: var(--danger); font-weight: 600;' : 'color: var(--text-tertiary);'"
            >
              {{ smartDate(latestMessage(conv)?.created_at) }}
            </span>
          </div>

          <!-- Listing name -->
          <p class="text-xs truncate mb-0.5" style="color: var(--text-tertiary);">
            📦 {{ conv.listing?.title }}
          </p>

          <!-- Bottom row: message preview + read ticks + unread badge -->
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1 min-w-0 flex-1">
              <!-- Read ticks for own last message -->
              <span v-if="isOwnLastMessage(conv)" class="flex-shrink-0">
                <svg v-if="latestMessage(conv)?.read_at" width="16" height="10" viewBox="0 0 16 10" fill="none" style="color: var(--primary);">
                  <path d="M1 5l3 3 5-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M5 5l3 3 5-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <svg v-else width="12" height="10" viewBox="0 0 12 10" fill="none" style="color: var(--text-tertiary);">
                  <path d="M1 5l3 3 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>

              <p
                class="text-xs truncate"
                :style="hasUnread(conv) && !isOwnLastMessage(conv)
                  ? 'color: var(--text-primary); font-weight: 600;'
                  : 'color: var(--text-secondary);'"
              >
                <span v-if="isOwnLastMessage(conv)" style="color: var(--text-tertiary);">You: </span>
                {{ latestMessage(conv)?.body || 'No messages yet' }}
              </p>
            </div>

            <!-- Unread count pill -->
            <span
              v-if="unreadCount(conv) > 0"
              class="flex-shrink-0 rounded-full text-white flex items-center justify-center"
              style="background: var(--danger); font-size: 10px; font-weight: 700; min-width: 18px; height: 18px; padding: 0 4px;"
            >
              {{ unreadCount(conv) > 9 ? '9+' : unreadCount(conv) }}
            </span>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/api/axios'

const auth = useAuthStore()
const conversations = ref([])
const loading = ref(true)
let pollInterval = null

function otherUser(conv) {
  return conv.buyer?.id === auth.user?.id ? conv.seller : conv.buyer
}

function latestMessage(conv) {
  if (!conv.messages || !conv.messages.length) return null
  // Sort by created_at descending and take first
  return [...conv.messages].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )[0]
}

function isOwnLastMessage(conv) {
  const msg = latestMessage(conv)
  return msg?.sender_id === auth.user?.id
}

function unreadCount(conv) {
  if (!conv.messages) return 0
  return conv.messages.filter(
    m => m.sender_id !== auth.user?.id && !m.read_at
  ).length
}

function hasUnread(conv) {
  return unreadCount(conv) > 0
}

const totalUnread = computed(() =>
  conversations.value.reduce((sum, c) => sum + unreadCount(c), 0)
)

// Sort conversations by latest message time — most recent first
const sortedConversations = computed(() => {
  return [...conversations.value].sort((a, b) => {
    const aMsg = latestMessage(a)
    const bMsg = latestMessage(b)
    if (!aMsg && !bMsg) return 0
    if (!aMsg) return 1
    if (!bMsg) return -1
    return new Date(bMsg.created_at) - new Date(aMsg.created_at)
  })
})

function smartDate(dt) {
  if (!dt) return ''
  const date = new Date(dt)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return diffMins + 'm ago'
  if (diffHours < 24) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    return days[date.getDay()]
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

async function fetchConversations() {
  try {
    const res = await api.get('/conversations')
    conversations.value = res.data.data
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchConversations()
  pollInterval = setInterval(fetchConversations, 5000)
})

onUnmounted(() => clearInterval(pollInterval))
</script>
