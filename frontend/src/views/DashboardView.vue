<template>
  <div class="dashboard-page">
    <!-- Welcome Section -->
    <div class="welcome-section">
      <h2 class="welcome-text">Welcome, {{ userStore.profile.name }}</h2>
    </div>

    <!-- Filters Section -->
    <div class="filters-card">
      <h3 class="filters-title">Filters</h3>
      <div class="filters-row">
        <div class="filter-group">
          <label class="filter-label">Section</label>
          <div class="select-wrapper">
            <svg class="filter-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            <select v-model="selectedSection" class="filter-select" :class="{ 'placeholder': !selectedSection }">
              <option value="">Select Section</option>
              <option v-for="section in sectionsStore.sectionOptions" :key="section.value" :value="section.value">
                {{ section.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="filter-group">
          <label class="filter-label">Date</label>
          <div class="date-wrapper" ref="dateWrapper">
            <svg class="calendar-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" @click="toggleCalendar">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <input
              type="text"
              :value="selectedDateDisplay"
              class="filter-input"
              placeholder="Select Date"
              readonly
              @click="toggleCalendar"
            >

            <!-- Custom Calendar Popup -->
            <div v-if="showDatePicker" class="custom-calendar">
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
                    selected: isSelected(cell.date),
                    today: isToday(cell.date),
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
    </div>

    <!-- Stats Overview -->
    <div class="stats-container">
      <div class="date-display">
        <div class="current-date">{{ selectedDay }},</div>
        <div class="current-full-date">{{ selectedFullDate }}</div>
      </div>

      <div class="stat-card total-stat-card">
        <div class="stat-content">
          <div class="stat-number total-number">{{ stats.totalStudents }}</div>
          <div class="stat-label total-label">Total<br>Students</div>
        </div>
        <div class="stat-icon total">
          <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        </div>
      </div>

      <div class="small-stats-grid">
        <div class="stat-card small-stat-card">
          <div class="stat-content">
            <div class="stat-number small-number">{{ stats.present }}</div>
            <div class="stat-label small-label">Present</div>
          </div>
          <div class="stat-icon present">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
        </div>

        <div class="stat-card small-stat-card">
          <div class="stat-content">
            <div class="stat-number small-number">{{ stats.absent }}</div>
            <div class="stat-label small-label">Absent</div>
          </div>
          <div class="stat-icon absent">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
          </div>
        </div>

        <div class="stat-card small-stat-card">
          <div class="stat-content">
            <div class="stat-number small-number">{{ stats.late }}</div>
            <div class="stat-label small-label">Late</div>
          </div>
          <div class="stat-icon late">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
        </div>

        <div class="stat-card small-stat-card">
          <div class="stat-content">
            <div class="stat-number small-number">{{ stats.cutting }}</div>
            <div class="stat-label small-label">Cutting</div>
          </div>
          <div class="stat-icon cutting">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Chart Section -->
    <div class="chart-card">
      <h3 class="chart-title">{{ chartTitle }}</h3>
      <div class="chart-container">
        <svg viewBox="0 0 800 300" class="attendance-chart">
          <!-- Grid lines -->
          <line v-for="(y, index) in [250, 200, 150, 100, 50]" :key="'grid-'+index"
                x1="60" :y1="y" x2="780" :y2="y" stroke="#e5e7eb" stroke-width="1"/>

          <!-- Y-axis labels -->
          <text v-for="(label, index) in chartYLabels" :key="'ylabel-'+index"
                x="40" :y="255 - (index * 50)" text-anchor="end" fill="#9ca3af" font-size="12">{{ label }}</text>

          <!-- X-axis labels -->
          <text v-for="(label, index) in chartXLabels" :key="'xlabel-'+index"
                :x="100 + (index * 70)" y="280" text-anchor="middle" fill="#6b7280" font-size="12">{{ label }}</text>

          <!-- Chart line -->
          <polyline v-if="chartPoints" fill="none" stroke="#fbbf24" stroke-width="3" :points="chartPoints"/>

          <!-- Data points -->
          <circle v-for="(point, index) in chartDataPoints" :key="'point-'+index"
                  :cx="point.x" :cy="point.y" r="5" fill="#fbbf24"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useUserStore } from '../stores/user'
import { useSectionsStore } from '../stores/sections'
import { useAttendanceStore } from '../stores/attendance'

const userStore = useUserStore()
const sectionsStore = useSectionsStore()
const attendanceStore = useAttendanceStore()

const selectedSection = ref('')
const selectedDate = ref(null)
const showDatePicker = ref(false)
const dateWrapper = ref(null)

const selectedDateDisplay = computed(() => {
  if (!selectedDate.value) return ''
  const month = String(selectedDate.value.getMonth() + 1).padStart(2, '0')
  const day = String(selectedDate.value.getDate()).padStart(2, '0')
  const year = String(selectedDate.value.getFullYear()).slice(-2)
  return `${month}/${day}/${year}`
})

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const currentMonth = ref(new Date().getMonth())
const currentYear = ref(new Date().getFullYear())

const currentMonthYear = computed(
  () => `${monthNames[currentMonth.value]} ${currentYear.value}`
)

const calendarDays = computed(() => {
  const cells = []
  const first = new Date(currentYear.value, currentMonth.value, 1)
  const startDay = first.getDay()
  const daysInMonth = new Date(
    currentYear.value,
    currentMonth.value + 1,
    0
  ).getDate()

  const prevMonthDays = new Date(
    currentYear.value,
    currentMonth.value,
    0
  ).getDate()

  for (let i = startDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i
    const date = new Date(currentYear.value, currentMonth.value - 1, day)
    cells.push({
      key: `p-${day}-${currentMonth.value}`,
      day,
      date,
      isCurrentMonth: false,
    })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(currentYear.value, currentMonth.value, d)
    cells.push({
      key: `c-${d}-${currentMonth.value}`,
      day: d,
      date,
      isCurrentMonth: true,
    })
  }

  while (cells.length < 42) {
    const d = cells.length - (startDay + daysInMonth) + 1
    const date = new Date(currentYear.value, currentMonth.value + 1, d)
    cells.push({
      key: `n-${d}-${currentMonth.value}`,
      day: d,
      date,
      isCurrentMonth: false,
    })
  }

  return cells
})

function toggleCalendar() {
  showDatePicker.value = !showDatePicker.value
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
  showDatePicker.value = false
}

function isSelected(date) {
  if (!selectedDate.value) return false
  return date.toDateString() === selectedDate.value.toDateString()
}

function isToday(date) {
  return date.toDateString() === new Date().toDateString()
}

function handleClickOutside(e) {
  if (dateWrapper.value && !dateWrapper.value.contains(e.target)) {
    showDatePicker.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))

// Stats loaded async based on selected section and date
const stats = ref({ totalStudents: 0, present: 0, absent: 0, late: 0, cutting: 0 })
const chartData = ref([])

async function refreshData() {
  const date = selectedDate.value || new Date()
  const [newStats, newChart] = await Promise.all([
    selectedSection.value
      ? attendanceStore.getStatsForSection(selectedSection.value, date)
      : attendanceStore.getStatsForAllSections(date),
    attendanceStore.getWeeklyData(selectedSection.value || null, date)
  ])
  stats.value = newStats
  chartData.value = newChart
}

watch([selectedSection, selectedDate], refreshData, { immediate: true })

const currentDay = computed(() => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const today = new Date()
  return days[today.getDay()]
})

const currentDate = computed(() => {
  const today = new Date()
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return today.toLocaleDateString('en-US', options)
})

// Selected date display
const selectedDay = computed(() => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const date = selectedDate.value || new Date()
  return days[date.getDay()]
})

const selectedFullDate = computed(() => {
  const date = selectedDate.value || new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const year = String(date.getFullYear()).slice(-2)
  return `${month}/${day}/${year}`
})

// Chart title based on selected section
const chartTitle = computed(() => {
  if (selectedSection.value) {
    const section = sectionsStore.getSectionByName(selectedSection.value)
    return section ? `${section.section_name} - Weekly Attendance` : 'Weekly Attendance Overview'
  }
  return 'All Sections - Weekly Attendance Overview'
})

// X-axis labels - fixed Week 1 to Week 10
const chartXLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8', 'Week 9', 'Week 10']

// Fixed Y-axis values: 20, 40, 60, 80, 100
const chartYLabels = [20, 40, 60, 80, 100]
const chartMaxValue = 100

// Calculate chart points for the polyline (fixed scale 0-100)
const chartPoints = computed(() => {
  if (!chartData.value.length) return ''

  const xStep = 70
  const startX = 100
  const chartHeight = 250

  return chartData.value.map((value, index) => {
    const x = startX + (index * xStep)
    const y = chartHeight - ((value / chartMaxValue) * 200)
    return `${x},${y}`
  }).join(' ')
})

// Calculate data points for circles (fixed scale 0-100)
const chartDataPoints = computed(() => {
  if (!chartData.value.length) return []

  const xStep = 70
  const startX = 100
  const chartHeight = 250

  return chartData.value.map((value, index) => ({
    x: startX + (index * xStep),
    y: chartHeight - ((value / chartMaxValue) * 200)
  }))
})
</script>

<style scoped>
.dashboard-page {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Welcome Section */
.welcome-section {
  margin-bottom: 16px;
  text-align: left;
  margin-top: 0;
}

.welcome-text {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #374151;
  margin: 0;
  line-height: 1.4;
}

/* Filters Card */
.filters-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: auto;
  position: relative;
  margin-bottom: 24px;
}

.filters-title {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 16px 0;
}

.filters-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.filter-group {
  flex: 1;
}

.filter-label {
  display: block;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.select-wrapper,
.date-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-icon {
  position: absolute;
  left: 12px;
  color: #6b7280;
  pointer-events: none;
}

.filter-select,
.filter-input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  color: #374151;
  background-color: white;
  cursor: pointer;
  appearance: none;
}

.filter-input {
  cursor: pointer;
}

.filter-select.placeholder {
  color: #9ca3af;
}

.calendar-icon {
  position: absolute;
  left: 12px;
  color: #6b7280;
  cursor: pointer;
}

/* Custom Calendar Popup */
.custom-calendar {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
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

/* Stats Container */
.stats-container {
  display: grid;
  grid-template-columns: 140px 1.2fr 2fr;
  gap: 12px;
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  align-items: stretch;
  min-height: 200px;
  height: 200px;
}

/* Small Stats Grid - 2x2 layout */
.small-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 10px;
  min-height: 160px;
}

.date-display {
  display: flex;
  flex-direction: column;
  gap: 4px;
  justify-content: center;
}

.current-date {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.current-full-date {
  font-family: 'Poppins', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: white;
  line-height: 1.3;
}

/* Stat Cards */
.stat-card {
  background-color: white;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-number {
  font-family: 'Poppins', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
}

.stat-label {
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  line-height: 1.3;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-svg {
  width: 26px;
  height: 26px;
}

.stat-icon.total {
  background-color: #dbeafe;
  color: #3b82f6;
}

.stat-icon.present {
  background-color: #d1fae5;
  color: #10b981;
}

.stat-icon.absent {
  background-color: #fee2e2;
  color: #ef4444;
}

.stat-icon.late {
  background-color: #fef3c7;
  color: #f59e0b;
}

.stat-icon.cutting {
  background-color: #e9d5ff;
  color: #9333ea;
}

/* Total Students - Larger Card */
.total-stat-card {
  padding: 20px;
}

.total-number {
  font-size: 36px;
}

.total-label {
  font-size: 14px;
  font-weight: 600;
}

/* Present, Absent, Late, Cutting - Smaller Uniform Cards */
.small-stat-card {
  padding: 12px;
}

.small-number {
  font-size: 22px;
}

.small-label {
  font-size: 12px;
}

/* Chart Card - Expanded */
.chart-card {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: 450px;
  height: 450px;
}

.chart-title {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 20px 0;
}

.chart-container {
  width: 100%;
  overflow-x: auto;
  min-height: 370px;
  height: 370px;
}

.attendance-chart {
  width: 100%;
  min-width: 600px;
  height: auto;
}

/* Responsive Breakpoints */
@media (max-width: 1200px) {
  .stats-container {
    grid-template-columns: 120px 1fr 2fr;
    gap: 10px;
    padding: 16px;
    min-height: 180px;
    height: 180px;
  }

  .small-stats-grid {
    min-height: 140px;
  }

  .stat-card {
    padding: 14px;
  }

  .stat-number {
    font-size: 24px;
  }

  .total-number {
    font-size: 32px;
  }

  .small-number {
    font-size: 20px;
  }

  .stat-icon {
    width: 36px;
    height: 36px;
  }

  .icon-svg {
    width: 20px;
    height: 20px;
  }

  .chart-card {
    min-height: 420px;
    height: 420px;
  }

  .chart-container {
    min-height: 340px;
    height: 340px;
  }
}

@media (max-width: 1024px) {
  .stats-container {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto 1fr;
    gap: 12px;
    min-height: 280px;
    height: auto;
  }

  .date-display {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 8px;
  }

  .total-stat-card {
    grid-row: 2;
  }

  .small-stats-grid {
    grid-row: 2;
    min-height: 120px;
  }

  .current-full-date {
    font-size: 18px;
  }

  .stat-number {
    font-size: 26px;
  }

  .total-number {
    font-size: 30px;
  }

  .small-number {
    font-size: 22px;
  }

  .chart-card {
    min-height: 380px;
    height: 380px;
  }

  .chart-container {
    min-height: 300px;
    height: 300px;
  }
}

@media (max-width: 768px) {
  .dashboard-page {
    padding: 16px;
  }

  .welcome-text {
    font-size: 20px;
    line-height: 1.4;
  }

  .filters-row {
    flex-direction: column;
  }

  .filters-card {
    max-width: 100%;
    min-height: 160px;
  }

  .stats-container {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto auto auto;
    gap: 10px;
    padding: 16px;
    min-height: 320px;
    height: auto;
  }

  .date-display {
    grid-column: 1 / -1;
    grid-row: 1;
    flex-direction: row;
    align-items: baseline;
    gap: 8px;
  }

  .total-stat-card {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .small-stats-grid {
    grid-column: 1 / -1;
    grid-row: 3;
    min-height: 120px;
  }

  .stat-card {
    padding: 14px;
  }

  .stat-number {
    font-size: 24px;
  }

  .total-number {
    font-size: 28px;
  }

  .small-number {
    font-size: 20px;
  }

  .stat-icon {
    width: 36px;
    height: 36px;
  }

  .icon-svg {
    width: 20px;
    height: 20px;
  }

  .chart-card {
    min-height: 350px;
    height: 350px;
  }

  .chart-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    min-height: 270px;
    height: 270px;
  }
}

@media (max-width: 480px) {
  .welcome-text {
    font-size: 18px;
    line-height: 1.4;
  }

  .stats-container {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
    padding: 12px;
    gap: 10px;
    min-height: 350px;
    height: auto;
  }

  .date-display {
    grid-column: 1 / -1;
    margin-bottom: 4px;
  }

  .total-stat-card {
    grid-column: 1 / -1;
  }

  .small-stats-grid {
    grid-column: 1 / -1;
    min-height: 200px;
  }

  .current-date {
    font-size: 14px;
  }

  .current-full-date {
    font-size: 16px;
  }

  .stat-card {
    padding: 12px;
    border-radius: 10px;
  }

  .stat-number {
    font-size: 22px;
  }

  .total-number {
    font-size: 26px;
  }

  .small-number {
    font-size: 18px;
  }

  .stat-label {
    font-size: 11px;
  }

  .small-label {
    font-size: 10px;
  }

  .stat-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
  }

  .icon-svg {
    width: 18px;
    height: 18px;
  }

  .filters-card {
    padding: 16px;
    min-height: auto;
  }

  .chart-card {
    padding: 16px;
    min-height: 320px;
    height: 320px;
  }

  .chart-container {
    min-height: 240px;
    height: 240px;
  }
}
</style>
