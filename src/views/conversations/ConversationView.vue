<template>
  <div class="page max-w-2xl flex flex-col" style="height: calc(100vh - 120px);">

    <!-- Header -->
    <div class="flex items-center gap-3 mb-4 animate-fade-up">
      <RouterLink to="/conversations" class="btn btn-ghost btn-sm p-2">
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </RouterLink>
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold text-white flex-shrink-0"
        style="background: linear-gradient(135deg, #6366F1, #8B5CF6);"
      >
        {{ otherUser?.name?.charAt(0)?.toUpperCase() }}
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-sm" style="color: var(--text-primary);">{{ otherUser?.name }}</p>
        <p class="text-xs truncate" style="color: var(--text-tertiary);">{{ conversation?.listing?.title }}</p>
      </div>
    </div>

    <!-- Messages -->
    <div ref="messagesEl" class="flex-1 overflow-y-auto space-y-1 pb-4 pr-1">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 5" :key="i" class="skeleton h-12 rounded-2xl" :class="i % 2 === 0 ? 'ml-8' : 'mr-8'"></div>
      </div>

      <template v-for="(item, index) in messagesWithDates" :key="index">

        <!-- Date separator -->
        <div v-if="item.type === 'date'" class="flex items-center gap-3 my-4">
          <div class="flex-1 h-px" style="background: var(--border);"></div>
          <span class="text-xs px-3 py-1 rounded-full flex-shrink-0" style="background: var(--surface-secondary); color: var(--text-tertiary);">
            {{ item.label }}
          </span>
          <div class="flex-1 h-px" style="background: var(--border);"></div>
        </div>

        <!-- Message bubble -->
        <div
          v-else
          class="flex"
          :class="item.sender_id === auth.user?.id ? 'justify-end' : 'justify-start'"
        >
          <div class="max-w-xs">
            <div
              class="px-4 py-2.5 text-sm"
              :style="item.sender_id === auth.user?.id
                ? 'background: var(--primary); color: white; border-radius: 20px 20px 4px 20px;'
                : 'background: var(--surface-secondary); color: var(--text-primary); border-radius: 20px 20px 20px 4px;'"
            >
              {{ item.body }}
            </div>

            <!-- Time and read receipt -->
            <div
              class="flex items-center gap-1 mt-0.5 px-1"
              :class="item.sender_id === auth.user?.id ? 'justify-end' : 'justify-start'"
            >
              <span class="text-xs" style="color: var(--text-tertiary);">
                {{ formatTime(item.created_at) }}
              </span>

              <!-- Read receipts for own messages -->
              <span v-if="item.sender_id === auth.user?.id">
                <!-- Double blue ticks — read -->
                <svg v-if="item.read_at" width="16" height="10" viewBox="0 0 16 10" fill="none" style="color: var(--primary);">
                  <path d="M1 5l3 3 5-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M5 5l3 3 5-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <!-- Single grey tick — sent not read -->
                <svg v-else width="12" height="10" viewBox="0 0 12 10" fill="none" style="color: var(--text-tertiary);">
                  <path d="M1 5l3 3 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
            </div>
          </div>
        </div>
      </template>

      <!-- Typing indicator -->
      <div v-if="otherIsTyping" class="flex justify-start mt-2">
        <div class="px-4 py-3 rounded-2xl" style="background: var(--surface-secondary); border-radius: 20px 20px 20px 4px;">
          <div class="flex gap-1 items-center">
            <div class="w-2 h-2 rounded-full" style="background: var(--text-tertiary); animation: bounce 1s infinite 0s;"></div>
            <div class="w-2 h-2 rounded-full" style="background: var(--text-tertiary); animation: bounce 1s infinite 0.15s;"></div>
            <div class="w-2 h-2 rounded-full" style="background: var(--text-tertiary); animation: bounce 1s infinite 0.3s;"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Input -->
    <div class="flex gap-2 pt-4 border-t" style="border-color: var(--border);">
      <input
        v-model="newMessage"
        @keyup.enter="sendMessage"
        @input="handleTyping"
        placeholder="Type a message..."
        class="input flex-1"
        style="border-radius: 99px; padding: 10px 20px;"
      />
      <button
        @click="sendMessage"
        :disabled="!newMessage.trim() || sending"
        class="btn btn-primary flex-shrink-0"
        style="border-radius: 99px; width: 44px; height: 44px; padding: 0;"
      >
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import api from '@/api/axios'

const route = useRoute()
const auth = useAuthStore()
const notifications = useNotificationStore()

const conversation = ref(null)
const messages = ref([])
const loading = ref(true)
const newMessage = ref('')
const sending = ref(false)
const messagesEl = ref(null)
const otherIsTyping = ref(false)

let pollInterval = null
let typingTimeout = null
let typingCheckInterval = null

const otherUser = computed(() => {
  if (!conversation.value) return null
  return conversation.value.buyer?.id === auth.user?.id
    ? conversation.value.seller
    : conversation.value.buyer
})

function formatTime(dt) {
  if (!dt) return ''
  return new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDateLabel(dt) {
  if (!dt) return ''
  const date = new Date(dt)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  if (msgDate.getTime() === today.getTime()) return 'Today'
  if (msgDate.getTime() === yesterday.getTime()) return 'Yesterday'

  const diffDays = Math.floor((today - msgDate) / 86400000)
  if (diffDays < 7) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    return days[date.getDay()]
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })
}

// Insert date separators between messages
const messagesWithDates = computed(() => {
  const result = []
  let lastDate = null

  for (const msg of messages.value) {
    const msgDate = new Date(msg.created_at)
    const dateKey = new Date(msgDate.getFullYear(), msgDate.getMonth(), msgDate.getDate()).getTime()

    if (dateKey !== lastDate) {
      result.push({ type: 'date', label: formatDateLabel(msg.created_at) })
      lastDate = dateKey
    }
    result.push(msg)
  }

  return result
})

async function scrollBottom() {
  await nextTick()
  if (messagesEl.value) {
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight
  }
}

async function fetchMessages(initial = false) {
  try {
    const res = await api.get('/notifications/conversation/' + route.params.id)
    const newMsgs = res.data.messages
    const hadMessages = messages.value.length

    if (newMsgs.length !== messages.value.length) {
      messages.value = newMsgs
      if (!initial || hadMessages === 0) scrollBottom()
    } else {
      // Check if any read_at values changed
      let changed = false
      for (let i = 0; i < newMsgs.length; i++) {
        if (newMsgs[i].read_at !== messages.value[i]?.read_at) {
          changed = true
          break
        }
      }
      if (changed) messages.value = newMsgs
    }

    notifications.fetchCounts()
  } catch (e) {
    //
  }
}

async function fetchConversation() {
  try {
    const res = await api.get('/conversations')
    conversation.value = res.data.data.find(c => c.id === route.params.id)
  } catch (e) {
    //
  }
}

function handleTyping() {
  const key = 'typing_' + route.params.id + '_' + auth.user?.id
  localStorage.setItem(key, Date.now().toString())
  clearTimeout(typingTimeout)
  typingTimeout = setTimeout(() => localStorage.removeItem(key), 3000)
}

function checkOtherTyping() {
  if (!otherUser.value) return
  const key = 'typing_' + route.params.id + '_' + otherUser.value.id
  const val = localStorage.getItem(key)
  otherIsTyping.value = val ? (Date.now() - parseInt(val)) < 4000 : false
}

async function sendMessage() {
  if (!newMessage.value.trim() || sending.value) return
  sending.value = true
  const body = newMessage.value
  newMessage.value = ''

  localStorage.removeItem('typing_' + route.params.id + '_' + auth.user?.id)

  try {
    const res = await api.post('/conversations/' + route.params.id + '/messages', { body })
    messages.value.push(res.data.data)
    scrollBottom()
    notifications.fetchCounts()
  } finally {
    sending.value = false
  }
}

onMounted(async () => {
  loading.value = true
  await fetchConversation()
  await fetchMessages(true)
  loading.value = false

  pollInterval = setInterval(() => fetchMessages(), 3000)
  typingCheckInterval = setInterval(checkOtherTyping, 1000)
})

onUnmounted(() => {
  clearInterval(pollInterval)
  clearInterval(typingCheckInterval)
  clearTimeout(typingTimeout)
  localStorage.removeItem('typing_' + route.params.id + '_' + auth.user?.id)
})
</script>

<style scoped>
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
</style>
