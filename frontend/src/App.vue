<template>
  <div class="app-container">
    <template v-if="!isLoginPage">
      <Sidebar />
      <main class="main-content">
        <div class="header-wrapper">
          <Header />
        </div>
        <div class="content-wrapper">
          <router-view />
        </div>
      </main>
    </template>
    <template v-else>
      <router-view />
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useSectionsStore } from './stores/sections'
import Sidebar from "./components/Sidebar.vue";
import Header from "./components/Header.vue";

const route = useRoute()
const sectionsStore = useSectionsStore()
const isLoginPage = computed(() => route.path === '/login')

onMounted(() => sectionsStore.fetchSections())
</script>

<style scoped>
.app-container {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background-color: white;
  overflow-x: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 307px; /* Match sidebar width */
  min-height: 100vh;
  transition: margin-left 0.3s ease;
}

.header-wrapper {
  padding: 32px 32px 0;
}

.content-wrapper {
  flex: 1;
  padding: 8px 32px 32px;
  overflow-x: hidden;
}

@media (max-width: 1024px) {
  .main-content {
    margin-left: 250px;
  }

  .header-wrapper {
    padding: 24px 24px 0;
  }

  .content-wrapper {
    padding: 8px 24px 24px;
  }
}

@media (max-width: 768px) {
  .app-container {
    flex-direction: column;
  }

  .main-content {
    margin-left: 0;
    min-height: auto;
  }

  .header-wrapper {
    padding: 16px 16px 0;
  }

  .content-wrapper {
    padding: 8px 16px 16px;
  }
}

@media (max-width: 480px) {
  .header-wrapper {
    padding: 12px 12px 0;
  }

  .content-wrapper {
    padding: 8px 12px 12px;
  }
}
</style>