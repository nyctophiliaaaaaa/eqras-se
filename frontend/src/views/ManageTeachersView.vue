<template>
  <div class="manage-teachers-container">
    <h2 class="page-title">Manage Teachers</h2>

    <div v-if="loading" class="loading-state">Loading teachers...</div>

    <div v-else class="teachers-table-wrapper">
      <table class="teachers-table">
        <thead>
          <tr>
            <th>Teacher</th>
            <th>Email</th>
            <th>Assigned Section</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="teachers.length === 0">
            <td colspan="4" class="empty-cell">No teacher accounts found.</td>
          </tr>
          <tr v-for="teacher in teachers" :key="teacher.user_id">
            <td class="teacher-name">{{ teacher.full_name }}</td>
            <td class="teacher-email">{{ teacher.email }}</td>
            <td>
              <select
                v-model="assignments[teacher.user_id]"
                class="section-select"
                :class="{ assigned: assignments[teacher.user_id] }"
              >
                <option value="">— Not assigned —</option>
                <option
                  v-for="section in sections"
                  :key="section.section_name"
                  :value="section.section_name"
                >
                  {{ section.section_name }}
                </option>
              </select>
            </td>
            <td>
              <button
                class="save-btn"
                :disabled="saving[teacher.user_id]"
                @click="saveAssignment(teacher.user_id)"
              >
                {{ saving[teacher.user_id] ? 'Saving...' : 'Save' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { supabase } from '../lib/supabase'
import { useSectionsStore } from '../stores/sections'

const sectionsStore = useSectionsStore()
const sections  = sectionsStore.sections
const teachers  = ref([])
const loading   = ref(true)
const assignments = reactive({})
const saving    = reactive({})

async function loadTeachers() {
  loading.value = true
  const { data, error } = await supabase.rpc('get_teachers')
  if (error) {
    alert('Failed to load teachers: ' + error.message)
  } else {
    teachers.value = data || []
    teachers.value.forEach(t => {
      assignments[t.user_id] = t.section_name || ''
    })
  }
  loading.value = false
}

async function saveAssignment(userId) {
  saving[userId] = true
  try {
    // Remove existing assignment
    const { error: delError } = await supabase
      .from('teacher_sections')
      .delete()
      .eq('user_id', userId)
    if (delError) throw delError

    // Insert new assignment if one is selected
    const selected = assignments[userId]
    if (selected) {
      const { error: insError } = await supabase
        .from('teacher_sections')
        .insert({ user_id: userId, section_name: selected })
      if (insError) throw insError
    }
  } catch (err) {
    alert('Failed to save: ' + err.message)
  } finally {
    saving[userId] = false
  }
}

onMounted(async () => {
  await sectionsStore.fetchSections()
  await loadTeachers()
})
</script>

<style scoped>
.manage-teachers-container {
  padding: 24px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-title {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 800;
  color: #374151;
  margin: 0 0 24px;
}

.loading-state {
  font-family: 'Poppins', sans-serif;
  color: #6b7280;
  padding: 40px;
  text-align: center;
}

.teachers-table-wrapper {
  background: white;
  border: 2px solid #860108;
  border-radius: 16px;
  overflow: hidden;
}

.teachers-table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'Poppins', sans-serif;
}

.teachers-table th {
  background: #f9fafb;
  padding: 14px 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: #860108;
  border-bottom: 1px solid #e5e7eb;
}

.teachers-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
}

.teachers-table tr:last-child td {
  border-bottom: none;
}

.teacher-name {
  font-weight: 600;
}

.teacher-email {
  color: #6b7280;
  font-size: 12px;
}

.empty-cell {
  text-align: center;
  color: #9ca3af;
  padding: 40px;
}

.section-select {
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  color: #374151;
  background: white;
  cursor: pointer;
  outline: none;
  min-width: 200px;
}

.section-select:focus {
  border-color: #860108;
}

.section-select.assigned {
  border-color: #10b981;
  color: #10b981;
  font-weight: 600;
}

.save-btn {
  padding: 6px 18px;
  background: #860108;
  color: white;
  border: none;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.save-btn:hover:not(:disabled) {
  background: #6b0a0a;
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
