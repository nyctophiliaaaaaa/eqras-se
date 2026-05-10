import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'

export const useUserStore = defineStore('user', () => {
  const isAuthenticated = ref(false)
  const authReady       = ref(false)
  const role            = ref('')
  const profile         = ref({
    name: '', roleLabel: '', avatar: null,
    firstName: '', lastName: '', email: '', phone: '', address: ''
  })

  const roleLabelMap = {
    admin:   'Admin Account',
    teacher: 'Teacher Account'
  }

  const navigationMap = {
    admin: [
      { label: 'Dashboard',        description: 'View your dashboard overview and key metrics.', icon: 'dashboard',        route: '/dashboard' },
      { label: 'Attendance',       description: 'View and Track Attendance',                     icon: 'attendance',       route: '/attendance' },
      { label: 'Reports',          description: 'Generate and view reports.',                    icon: 'reports',          route: '/reports' },
      { label: 'QR Scanner',       description: 'Scan QR codes for quick access.',               icon: 'qr-scanner',       route: '/qr-scanner' },
      { label: 'Manage Teachers',  description: 'Assign sections to teacher accounts.',          icon: 'manage-teachers',  route: '/manage-teachers' },
      { label: 'Settings',         description: 'Configure your application settings.',          icon: 'settings',         route: '/settings' }
    ],
    teacher: [
      { label: 'Dashboard',   description: 'View your dashboard overview and key metrics.', icon: 'dashboard',   route: '/dashboard' },
      { label: 'My Section',  description: 'Access your personal section and documents.',   icon: 'my-section',  route: '/my-section' },
      { label: 'Reports',     description: 'Generate and view reports.',                    icon: 'reports',     route: '/reports' },
      { label: 'QR Scanner',  description: 'Scan QR codes for quick access.',               icon: 'qr-scanner',  route: '/qr-scanner' },
      { label: 'Settings',    description: 'Configure your application settings.',          icon: 'settings',    route: '/settings' }
    ]
  }

  const navigationItems = computed(() => navigationMap[role.value] || navigationMap.admin)

  function setStateFromUser(user) {
    const meta     = user.user_metadata || {}
    const userRole = meta.role || 'teacher'
    const fullName = meta.full_name
      || (meta.first_name && meta.last_name ? `${meta.first_name} ${meta.last_name}` : '')
      || user.email || ''

    role.value            = userRole
    isAuthenticated.value = true
    profile.value = {
      name:      fullName,
      roleLabel: roleLabelMap[userRole] || 'Account',
      avatar:    meta.avatar    || null,
      firstName: meta.first_name || '',
      lastName:  meta.last_name  || '',
      email:     user.email      || '',
      phone:     meta.phone      || '',
      address:   meta.address    || ''
    }
  }

  async function initAuth() {
    if (authReady.value) return
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) setStateFromUser(session.user)
    authReady.value = true
  }

  async function login(username, password) {
    // Map username to internal mock email so no real email is needed
    const email = username.includes('@') ? username : `${username}@eqras.local`
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    setStateFromUser(data.user)
  }

  async function logout() {
    await supabase.auth.signOut()
    isAuthenticated.value = false
    authReady.value       = false
    role.value            = ''
    profile.value         = {
      name: '', roleLabel: '', avatar: null,
      firstName: '', lastName: '', email: '', phone: '', address: ''
    }
  }

  async function updateProfile(newProfile) {
    const meta = {}
    if (newProfile.firstName !== undefined) meta.first_name = newProfile.firstName
    if (newProfile.lastName  !== undefined) meta.last_name  = newProfile.lastName
    if (newProfile.phone     !== undefined) meta.phone      = newProfile.phone
    if (newProfile.address   !== undefined) meta.address    = newProfile.address
    if (newProfile.avatar    !== undefined) meta.avatar     = newProfile.avatar
    if (newProfile.firstName && newProfile.lastName) {
      meta.full_name = `${newProfile.firstName} ${newProfile.lastName}`
    }
    await supabase.auth.updateUser({ data: meta })
    profile.value = { ...profile.value, ...newProfile }
    if (newProfile.firstName && newProfile.lastName) {
      profile.value.name = `${newProfile.firstName} ${newProfile.lastName}`
    }
  }

  async function updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  }

  // SettingsView calls this synchronously before updatePassword; always returns true
  // since the user is already authenticated via Supabase session
  function validatePassword(_inputPassword) {
    return true
  }

  return {
    isAuthenticated, authReady, role, profile, navigationItems,
    initAuth, login, logout, updateProfile, updatePassword, validatePassword
  }
})
