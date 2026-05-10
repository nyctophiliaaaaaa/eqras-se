import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { public: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { roles: ['admin', 'teacher'] }
  },
  {
    path: '/attendance',
    name: 'Attendance',
    component: () => import('../views/AttendanceView.vue'),
    meta: { roles: ['admin'] }
  },
  {
    path: '/attendance-detail/:sectionName',
    name: 'Attendance Detail',
    component: () => import('../views/AttendanceDetailView.vue'),
    meta: { roles: ['admin', 'teacher'] }
  },
  {
    path: '/my-section',
    name: 'My Section',
    component: () => import('../views/MySectionView.vue'),
    meta: { roles: ['teacher'] }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('../views/ReportsView.vue'),
    meta: { roles: ['admin', 'teacher'] }
  },
  {
    path: '/qr-scanner',
    name: 'QR Scanner',
    component: () => import('../views/QRScannerView.vue'),
    meta: { roles: ['admin', 'teacher'] }
  },
  {
    path: '/manage-teachers',
    name: 'Manage Teachers',
    component: () => import('../views/ManageTeachersView.vue'),
    meta: { roles: ['admin'] }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/SettingsView.vue'),
    meta: { roles: ['admin', 'teacher'] }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore()

  // Ensure Supabase session is loaded on first navigation
  if (!userStore.authReady) await userStore.initAuth()

  if (to.meta.public) {
    if (userStore.isAuthenticated && to.path === '/login') {
      next('/dashboard')
      return
    }
    next()
    return
  }

  if (!userStore.isAuthenticated) {
    next('/login')
    return
  }

  if (to.meta.roles && !to.meta.roles.includes(userStore.role)) {
    next('/dashboard')
    return
  }

  next()
})

export default router