<template>
  <header class="content-header">
    <h2 class="page-title">{{ pageTitle }}</h2>

    <div v-if="!isSettingsPage" class="user-profile" :class="{ 'clickable': !isSettingsPage }" @click="goToSettings">
      <div class="user-avatar">
        <img v-if="userStore.profile.avatar" :src="userStore.profile.avatar" alt="User Avatar">
        <svg v-else width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="20" fill="#E5E7EB"/>
          <path d="M20 20C23.3137 20 26 17.3137 26 14C26 10.6863 23.3137 8 20 8C16.6863 8 14 10.6863 14 14C14 17.3137 16.6863 20 20 20Z" fill="#9CA3AF"/>
          <path d="M20 22C13.3726 22 8 24.6863 8 28V32H32V28C32 24.6863 26.6274 22 20 22Z" fill="#9CA3AF"/>
        </svg>
      </div>
      <div class="user-info">
        <div class="user-name">{{ userStore.profile.name }}</div>
        <div class="user-role">{{ userStore.profile.roleLabel }}</div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const pageTitle = computed(() => route.name || 'Dashboard')

const isSettingsPage = computed(() => route.path === '/settings')

function goToSettings() {
  if (!isSettingsPage.value) {
    router.push('/settings')
  }
}
</script>

<style scoped>
.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0;
  gap: 20px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  color: #800000;
  margin: 0;
  font-family: 'Poppins', sans-serif;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-profile.clickable {
  cursor: pointer;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.2;
}

.user-role {
  font-family: 'Poppins', sans-serif;
  font-size: 12px;
  font-weight: 400;
  color: #6b7280;
  line-height: 1.2;
}

@media (max-width: 768px) {
  .content-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .user-profile {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>