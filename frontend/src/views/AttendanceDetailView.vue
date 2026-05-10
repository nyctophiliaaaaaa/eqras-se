<template>
  <div class="attendance-detail-container">
    <!-- Subtitle Section -->
    <div class="subtitle-section">
      <h2 class="subtitle-text">My Section - Attendance Record</h2>
    </div>

    <!-- Section Info -->
    <div class="section-info">
      <div class="info-item">
        <span class="info-label">Section:</span>
        <span class="info-value">{{ sectionName }}</span>
      </div>
      <div class="info-item date-item">
        <span class="info-label">Date:</span>
        <div class="date-picker-wrapper" ref="dateWrapper">
          <input
            type="text"
            class="date-input"
            :value="selectedDateDisplay"
            placeholder="Select Date"
            readonly
            @click="toggleCalendar"
          />
          <svg
            class="calendar-icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            @click="toggleCalendar"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>

          <!-- Calendar Popup -->
          <div v-if="showCalendar" class="custom-calendar">
            <div class="calendar-header">
              <button class="nav-btn" type="button" @click="prevMonth">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span class="month-year">{{ currentMonthYear }}</span>
              <button class="nav-btn" type="button" @click="nextMonth">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
            <div class="calendar-weekdays">
              <span v-for="d in weekDays" :key="d" class="weekday">{{ d }}</span>
            </div>
            <div class="calendar-days">
              <span
                v-for="cell in calendarDays"
                :key="cell.key"
                class="day"
                :class="{
                  'other-month': !cell.isCurrentMonth,
                  'selected': isSelected(cell.date),
                  'today': isToday(cell.date),
                }"
                @click="selectDate(cell.date)"
              >
                {{ cell.day }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-container">
      <div class="stat-card-box">
        <div class="stat-main">
          <div class="stat-number">{{ totalStudents }}</div>
          <div class="stat-icon-bg blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
        </div>
        <div class="stat-label">Total Students</div>
        <div class="stat-gender">Male: {{ maleStudents }} Female: {{ femaleStudents }}</div>
      </div>

      <div class="stat-card-box">
        <div class="stat-main">
          <div class="stat-number">{{ totalPresent }}</div>
          <div class="stat-icon-bg green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
        </div>
        <div class="stat-label">Total Present</div>
        <div class="stat-gender">Male: {{ presentMale }} Female: {{ presentFemale }}</div>
      </div>

      <div class="stat-card-box">
        <div class="stat-main">
          <div class="stat-number">{{ totalAbsences }}</div>
          <div class="stat-icon-bg red">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
          </div>
        </div>
        <div class="stat-label">Total Absences</div>
        <div class="stat-gender">Male: {{ absentMale }} Female: {{ absentFemale }}</div>
      </div>

      <div class="stat-card-box">
        <div class="stat-main">
          <div class="stat-number">{{ totalLates }}</div>
          <div class="stat-icon-bg orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
        </div>
        <div class="stat-label">Total Lates</div>
        <div class="stat-gender">Male: {{ lateMale }} Female: {{ lateFemale }}</div>
      </div>

      <div class="stat-card-box">
        <div class="stat-main">
          <div class="stat-number">{{ totalCutting }}</div>
          <div class="stat-icon-bg purple">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
        </div>
        <div class="stat-label">Total Cutting</div>
        <div class="stat-gender">Male: {{ cuttingMale }} Female: {{ cuttingFemale }}</div>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="content-area">
      <!-- Table -->
      <div class="table-container">
        <table class="attendance-table">
          <colgroup>
            <col style="width: 30%;">
            <col style="width: 18%;">
            <col style="width: 15%;">
            <col style="width: 20%;">
            <col style="width: 17%;">
          </colgroup>
          <thead>
            <tr>
              <th>Student</th>
              <th>Time - In</th>
              <th>Gender</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="paginatedRecords.length === 0" class="empty-row">
              <td colspan="5" class="empty-cell">
                <div class="empty-content">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  <span>No attendance records yet</span>
                </div>
              </td>
            </tr>
            <tr v-for="record in paginatedRecords" :key="record.id">
              <td>{{ record.studentName }}</td>
              <td>{{ record.timeIn }}</td>
              <td>{{ record.gender }}</td>
              <td>
                <select
                  v-model="record.status"
                  :class="['status-select', record.status.toLowerCase()]"
                  @change="handleStatusChange(record)"
                >
                  <option value="Present" class="option-present">Present</option>
                  <option value="Absent" class="option-absent">Absent</option>
                  <option value="Late" class="option-late">Late</option>
                  <option value="Cutting" class="option-cutting">Cutting</option>
                </select>
              </td>
              <td>{{ formatDate(record.date) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-area">
        <div v-if="totalPages > 1" class="page-numbers">
          <button
            v-for="page in totalPages"
            :key="page"
            class="page-btn"
            :class="{ active: currentPage === page }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
        </div>
      </div>

    </div>

    <!-- Back Button - Outside grey container -->
    <div class="back-button-wrapper">
      <button class="back-btn" @click="goBack">
        Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAttendanceStore } from '../stores/attendance'

const route = useRoute()
const router = useRouter()
const attendanceStore = useAttendanceStore()

const sectionName = route.params.sectionName || ''

const attendanceRecords = ref([])
const loading = ref(false)

async function loadRecords() {
  loading.value = true
  attendanceRecords.value = await attendanceStore.getAttendanceRecords(sectionName, selectedDate.value)
  loading.value = false
}

// Computed stats based on records
const totalStudents = computed(() => attendanceRecords.value.length)
const totalPresent = computed(() => attendanceRecords.value.filter(r => r.status === 'Present').length)
const totalAbsences = computed(() => attendanceRecords.value.filter(r => r.status === 'Absent').length)
const totalLates = computed(() => attendanceRecords.value.filter(r => r.status === 'Late').length)

const maleStudents = computed(() => attendanceRecords.value.filter(r => r.gender === 'Male').length)
const femaleStudents = computed(() => attendanceRecords.value.filter(r => r.gender === 'Female').length)
const presentMale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Male' && r.status === 'Present').length)
const presentFemale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Female' && r.status === 'Present').length)
const absentMale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Male' && r.status === 'Absent').length)
const absentFemale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Female' && r.status === 'Absent').length)
const lateMale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Male' && r.status === 'Late').length)
const lateFemale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Female' && r.status === 'Late').length)

// Cutting stats
const totalCutting = computed(() => attendanceRecords.value.filter(r => r.status === 'Cutting').length)
const cuttingMale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Male' && r.status === 'Cutting').length)
const cuttingFemale = computed(() => attendanceRecords.value.filter(r => r.gender === 'Female' && r.status === 'Cutting').length)

// Calendar
const showCalendar = ref(false)
const dateWrapper = ref(null)
const selectedDate = ref(new Date())

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const currentMonth = ref(new Date().getMonth())
const currentYear = ref(new Date().getFullYear())

const currentMonthYear = computed(() => `${monthNames[currentMonth.value]} ${currentYear.value}`)

const selectedDateDisplay = computed(() => {
  if (!selectedDate.value) return ''
  const month = String(selectedDate.value.getMonth() + 1).padStart(2, '0')
  const day = String(selectedDate.value.getDate()).padStart(2, '0')
  const year = String(selectedDate.value.getFullYear()).slice(-2)
  return `${month}/${day}/${year}`
})

const calendarDays = computed(() => {
  const cells = []
  const first = new Date(currentYear.value, currentMonth.value, 1)
  const startDay = first.getDay()
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
  const prevMonthDays = new Date(currentYear.value, currentMonth.value, 0).getDate()

  for (let i = startDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i
    const date = new Date(currentYear.value, currentMonth.value - 1, day)
    cells.push({ key: `p-${day}-${currentMonth.value}`, day, date, isCurrentMonth: false })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(currentYear.value, currentMonth.value, d)
    cells.push({ key: `c-${d}-${currentMonth.value}`, day: d, date, isCurrentMonth: true })
  }

  while (cells.length < 42) {
    const d = cells.length - (startDay + daysInMonth) + 1
    const date = new Date(currentYear.value, currentMonth.value + 1, d)
    cells.push({ key: `n-${d}-${currentMonth.value}`, day: d, date, isCurrentMonth: false })
  }

  return cells
})

function toggleCalendar() {
  showCalendar.value = !showCalendar.value
}

function prevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value -= 1
  } else currentMonth.value -= 1
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value += 1
  } else currentMonth.value += 1
}

function selectDate(date) {
  selectedDate.value = date
  showCalendar.value = false
  loadRecords()
}

function isSelected(date) {
  if (!selectedDate.value) return false
  return date.toDateString() === selectedDate.value.toDateString()
}

function isToday(date) {
  return date.toDateString() === new Date().toDateString()
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  // Parse the date string manually to avoid timezone issues
  const [year, month, day] = dateStr.split('-').map(Number)
  // Format as MM/DD/YY
  return `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}/${String(year).slice(-2)}`
}

function handleClickOutside(e) {
  if (dateWrapper.value && !dateWrapper.value.contains(e.target)) {
    showCalendar.value = false
  }
}

// Pagination
const currentPage = ref(1)
const itemsPerPage = 10

const totalPages = computed(() => Math.ceil(sortedRecords.value.length / itemsPerPage))

// Sorted records - alphabetically by student name
const sortedRecords = computed(() => {
  return [...attendanceRecords.value].sort((a, b) => {
    return a.studentName.localeCompare(b.studentName)
  })
})

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return sortedRecords.value.slice(start, end)
})

function goToPage(page) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

function goBack() {
  router.back()
}

async function handleStatusChange(record) {
  const previousStatus = record.status
  try {
    const saved = await attendanceStore.updateRecordStatus(record.id, record.logId, selectedDate.value, sectionName, record.status)
    if (saved?.log_id) record.logId = saved.log_id
  } catch (err) {
    console.error('Failed to save status:', err)
    alert(`Failed to save: ${err.message}`)
    record.status = previousStatus
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  loadRecords()
})
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<style scoped>
.attendance-detail-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Subtitle Section */
.subtitle-section {
  margin-bottom: 18px;
}

.subtitle-text {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 800;
  color: #374151;
  margin: 0;
  line-height: 1.3;
}

.detail-header {
  margin-bottom: 24px;
}

.page-title {
  font-family: 'Poppins', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #374151;
  margin: 0;
}

/* Section Info */
.section-info {
  display: flex;
  gap: 60px;
  margin-bottom: 24px;
  align-items: center;
}

.date-item {
  margin-left: auto;
}

.date-picker-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.date-input {
  padding: 6px 32px 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  color: #860108;
  font-weight: 600;
  background: white;
  cursor: pointer;
  width: 120px;
  outline: none;
}

.date-input:focus {
  border-color: #860108;
}

.calendar-icon {
  position: absolute;
  right: 8px;
  color: #6b7280;
  cursor: pointer;
  pointer-events: none;
}

/* Custom Calendar Popup */
.custom-calendar {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  z-index: 50;
  min-width: 280px;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.nav-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
}

.nav-btn:hover {
  color: #860108;
  border-color: #860108;
}

.month-year {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #111827;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 6px;
}

.weekday {
  text-align: center;
  font-size: 12px;
  color: #9ca3af;
  font-family: 'Poppins', sans-serif;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 12px;
  cursor: pointer;
}

.day.other-month {
  color: #d1d5db;
  cursor: default;
}

.day.selected {
  background: #860108;
  color: white;
}

.day.today:not(.selected) {
  border: 2px solid #860108;
  color: #860108;
}

.day:hover:not(.other-month):not(.selected) {
  background: #f3f4f6;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
}

.info-label {
  font-weight: 600;
  color: #1f2937;
}

.info-value {
  color: #860108;
  font-weight: 600;
}

/* Stats Cards */
.stats-container {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  margin-bottom: 32px;
  min-height: 140px;
}

.stat-card-box {
  background: white;
  border: 2px solid #860108;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 140px;
  height: 140px;
}

.stat-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.stat-number {
  font-family: 'Poppins', sans-serif;
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
}

.stat-icon-bg {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon-bg.blue {
  background-color: #dbeafe;
  color: #3b82f6;
}

.stat-icon-bg.green {
  background-color: #d1fae5;
  color: #10b981;
}

.stat-icon-bg.red {
  background-color: #fee2e2;
  color: #ef4444;
}

.stat-icon-bg.orange {
  background-color: #fef3c7;
  color: #f59e0b;
}

.stat-icon-bg.purple {
  background-color: #e9d5ff;
  color: #9333ea;
}

.stat-label {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.stat-gender {
  font-family: 'Poppins', sans-serif;
  font-size: 12px;
  color: #9ca3af;
}

/* Status Badges */
.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.present {
  background-color: #d1fae5;
  color: #10b981;
}

.status-badge.late {
  background-color: #fef3c7;
  color: #f59e0b;
}

.status-badge.absent {
  background-color: #fee2e2;
  color: #ef4444;
}

.status-badge.cutting {
  background-color: #e9d5ff;
  color: #9333ea;
}

/* Status Select Dropdown */
.status-select {
  padding: 6px 10px;
  border-radius: 12px;
  font-family: 'Poppins', sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  min-width: 90px;
  text-align: center;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  padding-right: 24px;
}

.status-select:focus {
  box-shadow: 0 0 0 3px rgba(134, 1, 8, 0.1);
}

/* Present - Green */
.status-select.present {
  border: 1px solid #10b981;
  background-color: #d1fae5;
  color: #10b981;
}

/* Absent - Red */
.status-select.absent {
  border: 1px solid #ef4444;
  background-color: #fee2e2;
  color: #ef4444;
}

/* Late - Yellow/Orange */
.status-select.late {
  border: 1px solid #f59e0b;
  background-color: #fef3c7;
  color: #f59e0b;
}

/* Cutting - Purple */
.status-select.cutting {
  border: 1px solid #9333ea;
  background-color: #e9d5ff;
  color: #9333ea;
}

/* Option styles */
.status-select option {
  font-weight: 600;
  padding: 8px;
}

.status-select option[value="Present"] {
  background-color: #d1fae5;
  color: #10b981;
}

.status-select option[value="Absent"] {
  background-color: #fee2e2;
  color: #ef4444;
}

.status-select option[value="Late"] {
  background-color: #fef3c7;
  color: #f59e0b;
}

.status-select option[value="Cutting"] {
  background-color: #e9d5ff;
  color: #9333ea;
}

.status-select.cutting {
  background-color: #e9d5ff;
  border-color: #9333ea;
  color: #9333ea;
}

/* Content Area */
.content-area {
  background-color: #e5e7eb;
  border: 2px solid #860108;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  min-height: auto;
  height: auto;
}

/* Back Button Wrapper - Outside grey container */
.back-button-wrapper {
  margin-top: 16px;
  padding: 0 24px;
}

/* Table */
.table-container {
  background: white;
  border-radius: 12px;
  overflow-y: auto;
  min-height: 350px;
  height: 350px;
  margin-bottom: 20px;
  position: relative;
}

/* Custom scrollbar for table container */
.table-container::-webkit-scrollbar {
  width: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb {
  background: #860108;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #6b0a0a;
}

.attendance-table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'Poppins', sans-serif;
  table-layout: fixed;
}

.attendance-table th {
  background-color: #f9fafb;
  padding: 16px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #860108;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 10;
}

.attendance-table td {
  padding: 14px 16px;
  font-size: 14px;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  text-align: center;
}

.empty-row {
  height: 200px;
}

.empty-cell {
  text-align: center;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #9ca3af;
  font-family: 'Poppins', sans-serif;
}

/* Pagination */
.pagination-area {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 32px;
  margin-bottom: 24px;
}

.nav-arrow {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.2s ease;
}

.nav-arrow:hover {
  border-color: #860108;
  color: #860108;
}

.nav-arrow:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: white;
  border-radius: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-btn:hover {
  background-color: #f3f4f6;
}

.page-btn.active {
  background-color: #860108;
  color: white;
}

.dots {
  color: #9ca3af;
  font-family: 'Poppins', sans-serif;
}

/* Back Button */
.back-btn {
  padding: 12px 32px;
  background: white;
  color: #860108;
  border: 2px solid #860108;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background-color: #fef2f2;
}

/* Responsive */
@media (max-width: 1200px) {
  .stats-container {
    grid-template-columns: repeat(3, 1fr);
    min-height: 300px;
    height: auto;
  }

  .stat-card-box {
    min-height: 140px;
    height: 140px;
  }

  .content-area {
    min-height: 550px;
    height: 550px;
  }
}

@media (max-width: 900px) {
  .stats-container {
    grid-template-columns: repeat(2, 1fr);
    min-height: 300px;
    height: auto;
  }

  .content-area {
    min-height: 500px;
    height: 500px;
  }

  .table-container {
    min-height: 280px;
    height: 280px;
  }
}

@media (max-width: 768px) {
  .attendance-detail-container {
    padding: 16px;
  }

  .stats-container {
    grid-template-columns: 1fr;
    min-height: 700px;
    height: auto;
  }

  .stat-card-box {
    min-height: 120px;
    height: 120px;
  }

  .content-area {
    min-height: 500px;
    height: auto;
    padding: 16px;
  }

  .table-container {
    min-height: 300px;
    height: 300px;
  }

  .section-info {
    flex-wrap: wrap;
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .attendance-detail-container {
    padding: 16px;
  }

  .page-title {
    font-size: 22px;
  }

  .section-info {
    flex-direction: column;
    gap: 8px;
  }

  .info-item {
    font-size: 14px;
  }

  .stat-card-box {
    padding: 16px;
  }

  .stat-number {
    font-size: 28px;
  }

  .content-area {
    padding: 16px;
  }

  .table-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .attendance-table {
    min-width: 500px;
  }

  .attendance-table th,
  .attendance-table td {
    padding: 10px;
    font-size: 12px;
  }

  .pagination-area {
    flex-direction: column;
    gap: 12px;
  }

  .back-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 18px;
  }

  .info-item {
    font-size: 13px;
  }

  .stats-container {
    min-height: 600px;
    height: auto;
  }

  .stat-card-box {
    padding: 14px;
    min-height: 110px;
    height: 110px;
  }

  .stat-number {
    font-size: 24px;
  }

  .stat-label {
    font-size: 12px;
  }

  .content-area {
    padding: 12px;
    min-height: 450px;
  }

  .table-container {
    min-height: 250px;
    height: 250px;
  }
}
</style>