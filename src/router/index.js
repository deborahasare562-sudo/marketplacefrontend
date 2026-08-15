import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  // Public routes
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/listings/HomeView.vue'),
  },
  {
    path: '/listings/:id',
    name: 'listing',
    component: () => import('@/views/listings/ListingView.vue'),
  },

  // Auth routes
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { guest: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { guest: true },
  },

  // Authenticated routes
  {
    path: '/listings/create',
    name: 'listing-create',
    component: () => import('@/views/listings/CreateListingView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/activity',
    name: 'activity',
    component: () => import('@/views/profile/ActivityView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/conversations',
    name: 'conversations',
    component: () => import('@/views/conversations/ConversationsView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/conversations/:id',
    name: 'conversation',
    component: () => import('@/views/conversations/ConversationView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/offers',
    name: 'offers',
    component: () => import('@/views/offers/OffersView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/profile/ProfileView.vue'),
    meta: { requiresAuth: true },
  },

  // Admin routes
  {
    path: '/admin',
    name: 'admin',
    component: () => import('@/views/admin/AdminDashboard.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: () => import('@/views/admin/AdminUsers.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/listings',
    name: 'admin-listings',
    component: () => import('@/views/admin/AdminListings.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/categories',
    name: 'admin-categories',
    component: () => import('@/views/admin/AdminCategories.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/locations',
    name: 'admin-locations',
    component: () => import('@/views/admin/AdminLocations.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/reports',
    name: 'admin-reports',
    component: () => import('@/views/admin/AdminReports.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ name: 'login' })
  }

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next({ name: 'home' })
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return next({ name: 'home' })
  }

  next()
})

export default router