<template>
  <div class="attendance-record-container">
    <h2 class="page-title">My Section - Attendance Record</h2>

    <!-- Search and Filter -->
    <div class="toolbar">
      <div class="search-wrapper">
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="Search section..."
        />
        <button v-if="searchQuery" class="clear-btn" @click="searchQuery = ''">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <select v-model="selectedGrade" class="grade-filter">
        <option value="">All Grades</option>
        <option v-for="grade in gradeOptions" :key="grade" :value="grade">{{ grade }}</option>
      </select>
    </div>

    <div v-if="loading" class="no-results">Loading...</div>

    <div v-else-if="assignedNames.length === 0" class="no-results">
      You have not been assigned a section yet. Please contact your administrator.
    </div>

    <div v-else class="sections-grid">
      <template v-if="filteredSections.length === 0">
        <div class="no-results">No sections match your search.</div>
      </template>
      <div
        v-for="section in filteredSections"
        :key="section.section_name"
        class="section-card"
      >
        <h3 class="section-name">{{ section.section_name }}</h3>
        <div class="section-details">
          <div class="detail-item">
            <svg class="detail-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            <span>{{ section.year_level_name }}</span>
          </div>
        </div>
        <button class="record-btn" @click="goToRecord(section.section_name)">
          <svg class="btn-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          Record
        </button>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSectionsStore } from '../stores/sections'
import { supabase } from '../lib/supabase'

const router = useRouter()
const sectionsStore = useSectionsStore()

const searchQuery    = ref('')
const selectedGrade  = ref('')
const assignedNames  = ref([])
const loading        = ref(true)

const gradeOrder = ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']

const assignedSections = computed(() =>
  sectionsStore.sections.filter(s => assignedNames.value.includes(s.section_name))
)

const gradeOptions = computed(() => {
  const grades = new Set(assignedSections.value.map(s => s.year_level_name).filter(Boolean))
  return gradeOrder.filter(g => grades.has(g))
})

const filteredSections = computed(() =>
  assignedSections.value.filter(s => {
    const matchSearch = !searchQuery.value ||
      s.section_name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchGrade = !selectedGrade.value || s.year_level_name === selectedGrade.value
    return matchSearch && matchGrade
  })
)

function goToRecord(sectionName) {
  router.push({ name: 'Attendance Detail', params: { sectionName } })
}

onMounted(async () => {
  await sectionsStore.fetchSections()
  const { data } = await supabase
    .from('teacher_sections')
    .select('section_name')
  assignedNames.value = data?.map(r => r.section_name) || []
  loading.value = false
})
</script>

<style scoped>
.attendance-record-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 800;
  color: #374151;
  margin: 0 0 16px 0;
}

/* Toolbar */
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: center;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 320px;
}

.search-icon {
  position: absolute;
  left: 10px;
  color: #9ca3af;
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 9px 32px 9px 34px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  color: #374151;
  background: white;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus { border-color: #860108; }

.clear-btn {
  position: absolute;
  right: 8px;
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  display: flex;
  align-items: center;
  padding: 2px;
}

.clear-btn:hover { color: #374151; }

.grade-filter {
  padding: 9px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  color: #374151;
  background: white;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s;
  min-width: 140px;
}

.grade-filter:focus { border-color: #860108; }

/* Grid */
.sections-grid {
  background-color: #e5e7eb;
  border: 2px solid #860108;
  border-radius: 16px;
  padding: 40px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 140px;
  gap: 24px;
  align-items: stretch;
  justify-items: stretch;
  min-height: 500px;
  height: 500px;
  overflow-y: auto;
  align-content: start;
}

.no-results {
  grid-column: 1 / -1;
  text-align: center;
  padding: 80px 20px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  color: #9ca3af;
  font-weight: 500;
}

.section-card {
  background-color: white;
  border: 2px solid #860108;
  border-radius: 12px;
  padding: 12px 14px 10px 14px;
  display: flex;
  flex-direction: column;
  height: 130px;
  min-height: 130px;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

.section-name {
  font-family: 'Poppins', sans-serif;
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 4px 0;
  flex-shrink: 0;
  line-height: 1.3;
}

.section-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 0 0 auto;
  margin-bottom: 8px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  color: #6b7280;
}

.detail-icon { color: #6b7280; flex-shrink: 0; }

.record-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 6px;
  background-color: #860108;
  color: white;
  border: none;
  border-radius: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
  margin-top: auto;
}

.record-btn:hover {
  background-color: #6b0a0a;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(134, 1, 8, 0.3);
}

.btn-icon { flex-shrink: 0; }

@media (max-width: 1200px) {
  .sections-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 32px;
    gap: 20px;
    min-height: 450px;
    height: 450px;
  }
}

@media (max-width: 900px) {
  .sections-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 28px;
    gap: 18px;
    min-height: 400px;
    height: 400px;
  }
  .section-card { min-height: 130px; height: 130px; }
}

@media (max-width: 768px) {
  .attendance-record-container { padding: 16px; }
  .toolbar { flex-wrap: wrap; }
  .search-wrapper { max-width: 100%; flex: 1 1 200px; }
  .section-card { padding: 12px 12px 8px 12px; }
}

@media (max-width: 600px) {
  .page-title { font-size: 22px; margin-bottom: 12px; }
  .sections-grid {
    grid-template-columns: 1fr;
    padding: 24px;
    gap: 16px;
    min-height: 300px;
    height: 300px;
  }
  .section-card { min-height: 120px; height: 120px; }
  .section-name { font-size: 15px; }
  .detail-item { font-size: 12px; }
  .record-btn { padding: 6px; font-size: 12px; }
}

@media (max-width: 480px) {
  .sections-grid { padding: 20px; gap: 14px; min-height: 250px; }
  .section-card { padding: 10px 10px 6px 10px; min-height: 110px; height: 110px; }
  .section-name { font-size: 14px; }
  .detail-item { font-size: 11px; }
  .record-btn { padding: 5px; font-size: 11px; }
}
</style>
