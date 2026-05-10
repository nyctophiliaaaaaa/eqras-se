<template>
  <div class="reports-container">
    <!-- Subtitle Section -->
    <div class="subtitle-section">
      <h2 class="subtitle-text">Attendance Summary Report</h2>
    </div>

    <!-- Filters -->
    <div class="filters-card">
      <h3 class="filters-title">Filters</h3>

      <div class="filters-row">
        <div class="filter-group">
          <label class="filter-label">Section</label>
          <div class="select-wrapper">
            <svg
              class="filter-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
              />
            </svg>

            <select class="filter-select" v-model="selectedSection">
              <option value="">Select Section</option>
              <option v-for="section in sectionsStore.sections" :key="section.section_name" :value="section.section_name">
                {{ section.section_name }}
              </option>
            </select>
          </div>
        </div>

        <div class="filter-group">
          <label class="filter-label">Month</label>

          <div class="custom-dropdown" ref="monthDropdownRef">
            <div class="dropdown-trigger" @click="toggleMonthDropdown">
              <svg
                class="dropdown-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span class="dropdown-text">{{ selectedMonthDisplay || 'Select Month' }}</span>
              <svg
                class="dropdown-arrow"
                :class="{ open: showMonthDropdown }"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>

            <div v-if="showMonthDropdown" class="dropdown-menu">
              <div
                v-for="month in monthOptions"
                :key="month.value"
                class="dropdown-item"
                :class="{ selected: selectedMonthYear === month.value }"
                @click="selectMonth(month.value)"
              >
                {{ month.label }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="charts-section">
      <!-- Donut -->
      <div class="chart-card">
        <h3 class="chart-title">
          Attendance Status <br />
          Breakdown
        </h3>

        <div class="chart-content">
          <div class="donut-chart">
            <svg class="donut-svg" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#e5e7eb"
                stroke-width="30"
              />
              <!-- Present segment -->
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#10b981"
                stroke-width="30"
                :stroke-dasharray="presentDashArray"
                stroke-dashoffset="0"
                transform="rotate(-90 100 100)"
              />
              <!-- Late segment -->
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#f59e0b"
                stroke-width="30"
                :stroke-dasharray="lateDashArray"
                :stroke-dashoffset="lateDashOffset"
                transform="rotate(-90 100 100)"
              />
              <!-- Absent segment -->
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#ef4444"
                stroke-width="30"
                :stroke-dasharray="absentDashArray"
                :stroke-dashoffset="absentDashOffset"
                transform="rotate(-90 100 100)"
              />
              <!-- Cutting segment -->
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#9333ea"
                stroke-width="30"
                :stroke-dasharray="cuttingDashArray"
                :stroke-dashoffset="cuttingDashOffset"
                transform="rotate(-90 100 100)"
              />
            </svg>

            <div class="donut-center">
              <div class="donut-number">{{ totalStudents }}</div>
              <div class="donut-label">Total Students</div>
            </div>
          </div>

          <div class="chart-legend">
            <div class="legend-item">
              <span class="legend-color green"></span>
              <span class="legend-text">Present {{ presentPercent }}%</span>
            </div>
            <div class="legend-item">
              <span class="legend-color yellow"></span>
              <span class="legend-text">Late {{ latePercent }}%</span>
            </div>
            <div class="legend-item">
              <span class="legend-color red"></span>
              <span class="legend-text">Absent {{ absentPercent }}%</span>
            </div>
            <div class="legend-item">
              <span class="legend-color purple"></span>
              <span class="legend-text">Cutting {{ cuttingPercent }}%</span>
            </div>

            <div class="attendance-rate">
              <div class="rate-label">Overall Attendance Rate</div>
              <div class="rate-value">
                {{ attendanceRate }}%
                <svg
                  class="trend-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
              </div>
              <div class="rate-subtitle">vs Last Month</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Line -->
      <div class="chart-card">
        <h3 class="chart-title">Weekly Attendance Trend</h3>
        <div class="line-chart-container">
          <svg class="line-chart" viewBox="0 0 400 200">
            <line x1="40" y1="160" x2="380" y2="160" stroke="#e5e7eb" />
            <line x1="40" y1="120" x2="380" y2="120" stroke="#e5e7eb" />
            <line x1="40" y1="80" x2="380" y2="80" stroke="#e5e7eb" />
            <line x1="40" y1="40" x2="380" y2="40" stroke="#e5e7eb" />

            <text x="30" y="165" text-anchor="end" fill="#9ca3af" font-size="10">
              0
            </text>
            <text x="30" y="125" text-anchor="end" fill="#9ca3af" font-size="10">
              10
            </text>
            <text x="30" y="85" text-anchor="end" fill="#9ca3af" font-size="10">
              20
            </text>
            <text x="30" y="45" text-anchor="end" fill="#9ca3af" font-size="10">
              30
            </text>
            <text x="30" y="25" text-anchor="end" fill="#9ca3af" font-size="10">
              40
            </text>

            <text x="70" y="180" text-anchor="middle" fill="#6b7280" font-size="10">
              Week 1
            </text>
            <text x="170" y="180" text-anchor="middle" fill="#6b7280" font-size="10">
              Week 2
            </text>
            <text x="270" y="180" text-anchor="middle" fill="#6b7280" font-size="10">
              Week 3
            </text>
            <text x="370" y="180" text-anchor="middle" fill="#6b7280" font-size="10">
              Week 4
            </text>

            <!-- Weekly attendance trend line -->
            <polyline
              fill="none"
              stroke="#f59e0b"
              stroke-width="2"
              :points="trendLinePoints"
            />
            <circle cx="70" :cy="trendPointY(0)" r="4" fill="#f59e0b" />
            <circle cx="170" :cy="trendPointY(1)" r="4" fill="#f59e0b" />
            <circle cx="270" :cy="trendPointY(2)" r="4" fill="#f59e0b" />
            <circle cx="370" :cy="trendPointY(3)" r="4" fill="#f59e0b" />
          </svg>
        </div>
      </div>
    </div>

    <!-- Buttons -->
    <div class="action-buttons">
      <button class="export-btn" type="button" @click="exportReport">
        Export Report
      </button>

      <button class="email-btn" type="button" @click="openEmailModal">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
          <polyline points="22,6 12,13 2,6"></polyline>
        </svg>
        Email Report
      </button>
    </div>

    <!-- Email Modal -->
    <div v-if="showEmailModal" class="modal-overlay" @click="closeEmailModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Email Report</h3>
          <button class="modal-close" @click="closeEmailModal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label required">Recipient(s)</label>
            <input
              v-model="emailRecipients"
              type="text"
              class="form-input"
              :class="{ error: emailError && !emailRecipients }"
              placeholder="Enter email addresses"
            />
            <span v-if="emailError && !emailRecipients" class="error-text">Recipient is required</span>
          </div>
          <div class="form-group">
            <label class="form-label">Subject</label>
            <input
              v-model="emailSubject"
              type="text"
              class="form-input"
              readonly
            />
          </div>
          <div class="form-group">
            <label class="form-label required">Message</label>
            <textarea
              v-model="emailMessage"
              class="form-textarea"
              :class="{ error: emailError && !emailMessage }"
              rows="4"
              placeholder="Enter your message"
            ></textarea>
            <span v-if="emailError && !emailMessage" class="error-text">Message is required</span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeEmailModal">Cancel</button>
          <button class="send-btn" @click="sendEmail" :disabled="!emailRecipients || !emailMessage">Send Email</button>
        </div>
      </div>
    </div>

    <!-- Email Sent Success Modal -->
    <div v-if="showSuccessModal" class="modal-overlay" @click="closeSuccessModal">
      <div class="success-modal-content" @click.stop>
        <div class="success-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="8 12 11 15 16 9"></polyline>
          </svg>
        </div>
        <h3 class="success-title">Email Sent!</h3>
        <p class="success-message">Your Attendance Summary Report has been successfully sent to the recipient(s).</p>
        <button class="close-btn" @click="closeSuccessModal">Close</button>
      </div>
    </div>

    <!-- Student Attendance Activity Modal -->
    <div v-if="showStudentModal" class="modal-overlay" @click="closeStudentModal">
      <div class="student-modal-content" @click.stop>
        <div class="student-modal-header">
          <h3 class="student-modal-title">Name: <span class="student-name">{{ selectedStudent?.studentName }}</span></h3>
          <button class="modal-close" @click="closeStudentModal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="student-modal-body">
          <!-- Summary Stats -->
          <div class="student-summary-stats">
            <div class="stat-box present">
              <span class="stat-number">{{ selectedStudent?.totalPresents || 0 }}</span>
              <span class="stat-label">Present</span>
            </div>
            <div class="stat-box absent">
              <span class="stat-number">{{ selectedStudent?.totalAbsences || 0 }}</span>
              <span class="stat-label">Absent</span>
            </div>
            <div class="stat-box late">
              <span class="stat-number">{{ selectedStudent?.totalLates || 0 }}</span>
              <span class="stat-label">Late</span>
            </div>
            <div class="stat-box cutting">
              <span class="stat-number">{{ selectedStudent?.totalCutting || 0 }}</span>
              <span class="stat-label">Cutting</span>
            </div>
          </div>

          <!-- Attendance Records List -->
          <div class="attendance-records-section">
            <h4 class="records-title">Attendance Records</h4>
            <div class="attendance-records-list">
              <div v-if="studentAttendanceRecords.length === 0" class="no-records">
                No attendance records found for this month.
              </div>
              <div
                v-for="record in studentAttendanceRecords"
                :key="record.date"
                class="attendance-record-item"
              >
                <span class="record-date">{{ formatRecordDate(record.date) }}</span>
                <span
                  class="record-status"
                  :class="record.status.toLowerCase()"
                >
                  {{ record.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Table Container (like your screenshot) -->
    <div class="summary-section">
      <div class="summary-header">
        <div class="summary-item">
          <span class="summary-label">Section:</span>
          <span class="summary-value">{{ displaySection }}</span>
        </div>

        <div class="summary-item">
          <span class="summary-label">Date:</span>
          <span class="summary-value">{{ displayDate }}</span>
        </div>

        <div class="summary-item">
          <span class="summary-label">Subject:</span>
          <span class="summary-value">{{ displaySubject }}</span>
        </div>
      </div>

      <div class="table-wrapper">
        <div class="table-header">
          <table class="header-table">
            <thead>
              <tr>
                <th style="width: 25%">Student Name</th>
                <th style="width: 15%">Gender</th>
                <th style="width: 15%">Total Presents</th>
                <th style="width: 15%">Total Absences</th>
                <th style="width: 15%">Total Lates</th>
                <th style="width: 15%">Total Cutting</th>
              </tr>
            </thead>
          </table>
        </div>
        <div class="table-body">
          <table class="body-table">
            <tbody>
              <tr v-if="rows.length === 0" class="empty-row">
                <td colspan="6" class="empty-cell">No data available</td>
              </tr>
              <tr v-for="r in paginatedRows" :key="r.id">
                <td style="width: 25%">
                  <a href="#" class="student-link" @click.prevent="openStudentModal(r)">{{ r.studentName }}</a>
                </td>
                <td style="width: 15%">{{ r.gender }}</td>
                <td style="width: 15%">{{ r.totalPresents }}</td>
                <td style="width: 15%">{{ r.totalAbsences }}</td>
                <td style="width: 15%">{{ r.totalLates }}</td>
                <td style="width: 15%">{{ r.totalCutting }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="totalPages > 1" class="table-pagination">
        <button
          v-for="page in totalPages"
          :key="page"
          class="page-num"
          :class="{ active: currentPage === page }"
          type="button"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useSectionsStore } from '../stores/sections'
import { useAttendanceStore } from '../stores/attendance'

const sectionsStore = useSectionsStore()
const attendanceStore = useAttendanceStore()

// Get current month-year as default
const today = new Date();
const currentMonthYear = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

const selectedSection = ref("");
const selectedMonthYear = ref(currentMonthYear); // Format: "2026-03" for March 2026

// Custom dropdown state
const showMonthDropdown = ref(false);
const monthDropdownRef = ref(null);

function toggleMonthDropdown() {
  showMonthDropdown.value = !showMonthDropdown.value;
}

function selectMonth(value) {
  selectedMonthYear.value = value;
  showMonthDropdown.value = false;
}

function handleClickOutside(e) {
  if (monthDropdownRef.value && !monthDropdownRef.value.contains(e.target)) {
    showMonthDropdown.value = false;
  }
}

onMounted(() => document.addEventListener("click", handleClickOutside));
onUnmounted(() => document.removeEventListener("click", handleClickOutside));

// Generate month options (past 12 months up to current month only)
const monthOptions = computed(() => {
  const options = [];
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Generate options for past 12 months up to current month (no future months)
  for (let i = -12; i <= 0; i++) {
    const date = new Date(currentYear, currentMonth + i, 1);
    const year = date.getFullYear();
    const month = date.getMonth();
    const value = `${year}-${String(month + 1).padStart(2, '0')}`;
    const label = date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
    options.push({ value, label });
  }
  return options.reverse();
});

const selectedMonthDisplay = computed(() => {
  if (!selectedMonthYear.value) return "";
  const option = monthOptions.value.find(m => m.value === selectedMonthYear.value);
  return option ? option.label : "";
});

const displaySection = computed(() => {
  if (!selectedSection.value) return "-"
  const section = sectionsStore.getSectionByName(selectedSection.value)
  return section ? section.section_name : "-"
});
const displayDate = computed(() => selectedMonthDisplay.value || "-");
const displaySubject = computed(() => "HR");

// Report data
const totalStudents = ref(0);
const attendanceRate = ref(0);
const rows = ref([]);

// Chart data
const presentCount = ref(0);
const lateCount = ref(0);
const absentCount = ref(0);
const cuttingCount = ref(0);
const weeklyTrend = ref([0, 0, 0, 0]);

// Donut chart calculations
const totalAttendance = computed(() => presentCount.value + lateCount.value + absentCount.value + cuttingCount.value);

const presentPercent = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return Math.round((presentCount.value / totalAttendance.value) * 100);
});

const latePercent = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return Math.round((lateCount.value / totalAttendance.value) * 100);
});

const absentPercent = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return Math.round((absentCount.value / totalAttendance.value) * 100);
});

// SVG circle circumference = 2 * PI * r = 2 * 3.14159 * 80 ≈ 502
const CIRCUMFERENCE = 502;

const presentDashArray = computed(() => {
  if (totalAttendance.value === 0) return `0 ${CIRCUMFERENCE}`;
  const length = (presentCount.value / totalAttendance.value) * CIRCUMFERENCE;
  return `${length} ${CIRCUMFERENCE}`;
});

const lateDashArray = computed(() => {
  if (totalAttendance.value === 0) return `0 ${CIRCUMFERENCE}`;
  const length = (lateCount.value / totalAttendance.value) * CIRCUMFERENCE;
  return `${length} ${CIRCUMFERENCE}`;
});

const lateDashOffset = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return -((presentCount.value / totalAttendance.value) * CIRCUMFERENCE);
});

const absentDashArray = computed(() => {
  if (totalAttendance.value === 0) return `0 ${CIRCUMFERENCE}`;
  const length = (absentCount.value / totalAttendance.value) * CIRCUMFERENCE;
  return `${length} ${CIRCUMFERENCE}`;
});

const absentDashOffset = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return -(((presentCount.value + lateCount.value) / totalAttendance.value) * CIRCUMFERENCE);
});

const cuttingPercent = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return Math.round((cuttingCount.value / totalAttendance.value) * 100);
});

const cuttingDashArray = computed(() => {
  if (totalAttendance.value === 0) return `0 ${CIRCUMFERENCE}`;
  const length = (cuttingCount.value / totalAttendance.value) * CIRCUMFERENCE;
  return `${length} ${CIRCUMFERENCE}`;
});

const cuttingDashOffset = computed(() => {
  if (totalAttendance.value === 0) return 0;
  return -(((presentCount.value + lateCount.value + absentCount.value) / totalAttendance.value) * CIRCUMFERENCE);
});

// Line chart calculations
// Chart dimensions: y ranges from 25 (max) to 160 (min)
// x positions: 70, 170, 270, 370
const CHART_MAX_Y = 25;
const CHART_MIN_Y = 160;
const CHART_MAX_VALUE = 40;

function valueToY(value) {
  if (value <= 0) return CHART_MIN_Y;
  const ratio = Math.min(value, CHART_MAX_VALUE) / CHART_MAX_VALUE;
  return CHART_MIN_Y - (ratio * (CHART_MIN_Y - CHART_MAX_Y));
}

function trendPointY(index) {
  if (!weeklyTrend.value || weeklyTrend.value.length <= index) return CHART_MIN_Y;
  return valueToY(weeklyTrend.value[index]);
}

const trendLinePoints = computed(() => {
  const xPositions = [70, 170, 270, 370];
  return weeklyTrend.value.map((value, index) => {
    const x = xPositions[index] || 70 + (index * 100);
    const y = valueToY(value);
    return `${x},${y}`;
  }).join(' ');
});

// Generate report data based on selected filters
async function generateReport() {
  if (!selectedSection.value || !selectedMonthYear.value) {
    totalStudents.value = 0
    attendanceRate.value = 0
    rows.value = []
    presentCount.value = 0
    lateCount.value = 0
    absentCount.value = 0
    cuttingCount.value = 0
    weeklyTrend.value = [0, 0, 0, 0]
    return
  }

  const [yearStr, monthStr] = selectedMonthYear.value.split('-')
  const year  = parseInt(yearStr)
  const month = parseInt(monthStr)
  const daysInMonth = new Date(year, month, 0).getDate()
  const today = new Date()

  // Fetch all students + all logs for the month in 2 queries
  const { students, logs } = await attendanceStore.getMonthlyData(selectedSection.value, year, month)

  if (!students.length) {
    rows.value = []
    totalStudents.value = 0
    presentCount.value = 0
    lateCount.value = 0
    absentCount.value = 0
    cuttingCount.value = 0
    attendanceRate.value = 0
    const monthLastDay = new Date(year, month, 0)
    const reportDate = monthLastDay < today ? monthLastDay : today
    weeklyTrend.value = (await attendanceStore.getWeeklyData(selectedSection.value, reportDate)).slice(-4)
    return
  }

  // Group logs by student → date, keeping highest-priority log per day
  // (same logic as getAttendanceRecords: Cutting 4 > Present 3 > Late 2 > Absent 1)
  const statusPriority = { Cutting: 4, Present: 3, Late: 2, Absent: 1 }
  const logsByStudentDate = {}
  const datesWithLogs = new Set()
  logs.forEach(l => {
    const dateStr = new Date(l.tap_time).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })
    datesWithLogs.add(dateStr)
    if (!logsByStudentDate[l.student_id]) logsByStudentDate[l.student_id] = {}
    const existing = logsByStudentDate[l.student_id][dateStr]
    const newPri   = l.is_cutting ? 4 : (statusPriority[l.status] || 1)
    const existPri = existing ? (existing.is_cutting ? 4 : (statusPriority[existing.status] || 1)) : 0
    if (newPri > existPri) logsByStudentDate[l.student_id][dateStr] = l
  })

  // School days = Mon–Fri + any weekend day that has actual attendance logs
  const schoolDateStrings = []
  for (let d = 1; d <= daysInMonth; d++) {
    const check = new Date(year, month - 1, d)
    if (check > today) break
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const dow = check.getDay()
    if (dow !== 0 && dow !== 6) {
      schoolDateStrings.push(dateStr)
    } else if (datesWithLogs.has(dateStr)) {
      schoolDateStrings.push(dateStr)
    }
  }

  // Per-student aggregation across all school days
  const studentMap = {}
  students.forEach(s => {
    studentMap[s.student_id] = {
      id:            s.student_id,
      studentName:   s.full_name,
      gender:        s.gender === 'M' ? 'Male' : 'Female',
      totalPresents: 0,
      totalAbsences: 0,
      totalLates:    0,
      totalCutting:  0
    }
  })

  schoolDateStrings.forEach(dateStr => {
    students.forEach(s => {
      const log    = logsByStudentDate[s.student_id]?.[dateStr] || null
      const status = !log             ? 'Absent'
                   : log.is_cutting  ? 'Cutting'
                   : log.status       || 'Absent'
      const stat = studentMap[s.student_id]
      if      (status === 'Present') stat.totalPresents++
      else if (status === 'Late')    stat.totalLates++
      else if (status === 'Cutting') stat.totalCutting++
      else                           stat.totalAbsences++
    })
  })

  rows.value = Object.values(studentMap).sort((a, b) => {
    if (a.gender === 'Male' && b.gender === 'Female') return -1
    if (a.gender === 'Female' && b.gender === 'Male') return 1
    return a.studentName.localeCompare(b.studentName)
  })
  totalStudents.value = rows.value.length

  // Aggregate totals for donut chart
  let sumPresent = 0, sumLate = 0, sumAbsent = 0, sumCutting = 0
  rows.value.forEach(r => {
    sumPresent  += r.totalPresents
    sumLate     += r.totalLates
    sumAbsent   += r.totalAbsences
    sumCutting  += r.totalCutting
  })
  presentCount.value = sumPresent
  lateCount.value    = sumLate
  absentCount.value  = sumAbsent
  cuttingCount.value = sumCutting

  const totalStudentDays = sumPresent + sumLate + sumAbsent + sumCutting
  attendanceRate.value = totalStudentDays > 0
    ? Math.round(((sumPresent + sumLate) / totalStudentDays) * 100)
    : 0

  // Weekly trend
  const monthLastDay = new Date(year, month, 0)
  const reportDate   = monthLastDay < today ? monthLastDay : today
  const weeklyData   = await attendanceStore.getWeeklyData(selectedSection.value, reportDate)
  weeklyTrend.value  = weeklyData.slice(-4)
}

// Watch for filter changes
watch([selectedSection, selectedMonthYear], async () => {
  await generateReport()
}, { immediate: true })

// Pagination
const currentPage = ref(1);
const itemsPerPage = 10;

const totalPages = computed(() => Math.ceil(rows.value.length / itemsPerPage));

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return rows.value.slice(start, end);
});

function goToPage(page) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
}

function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
}


async function exportReport() {
  if (!selectedMonthYear.value) {
    alert('Please select a month before exporting.');
    return;
  }

  const [year, month] = selectedMonthYear.value.split('-');

  try {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
    const res = await fetch(`${backendUrl}/generate-sf2?month=${month}&year=${year}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Server error ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SF2_${selectedMonthDisplay.value}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    alert(`Export failed: ${err.message}\n\nMake sure the backend server is running:\n  cd backend && npm start`);
  }
}

// Email Modal
const showEmailModal = ref(false);
const showSuccessModal = ref(false);
const emailRecipients = ref('');
const emailError = ref(false);
const emailSubject = computed(() => {
  return `Attendance Summary Report.xlsx - ${displayDate.value}`;
});
const emailMessage = ref('');

function openEmailModal() {
  showEmailModal.value = true;
  emailError.value = false;
}

function closeEmailModal() {
  showEmailModal.value = false;
  emailRecipients.value = '';
  emailMessage.value = '';
  emailError.value = false;
}

function sendEmail() {
  // Validate required fields
  if (!emailRecipients.value || !emailMessage.value) {
    emailError.value = true;
    return;
  }

  // Simulate email sent
  showEmailModal.value = false;
  showSuccessModal.value = true;
  emailError.value = false;
}

function closeSuccessModal() {
  showSuccessModal.value = false;
  emailRecipients.value = '';
  emailMessage.value = '';
}

// Student Attendance Modal
const showStudentModal = ref(false);
const selectedStudent = ref(null);

function openStudentModal(student) {
  selectedStudent.value = student;
  showStudentModal.value = true;
  loadStudentRecords(student);
}

function closeStudentModal() {
  showStudentModal.value = false;
  selectedStudent.value = null;
}

// Per-student attendance records for the modal (populated when modal opens)
const studentAttendanceRecords = ref([]);

async function loadStudentRecords(student) {
  if (!student || !selectedMonthYear.value || !selectedSection.value) {
    studentAttendanceRecords.value = [];
    return;
  }

  const [yearStr, monthStr] = selectedMonthYear.value.split('-');
  const year  = parseInt(yearStr);
  const month = parseInt(monthStr);
  const { logs } = await attendanceStore.getMonthlyData(selectedSection.value, year, month);

  // Dedup: best log per day for this student
  const dayLogMap = {};
  logs
    .filter(l => l.student_id === student.id)
    .forEach(l => {
      const date = new Date(l.tap_time).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
      const existing = dayLogMap[date];
      if (!existing || l.is_cutting || (existing.status === 'Absent' && !l.is_cutting && l.status !== 'Absent')) {
        dayLogMap[date] = l;
      }
    });

  // Build a record for every school day (Mon–Fri) up to today
  const today       = new Date();
  const daysInMonth = new Date(year, month, 0).getDate();
  const records     = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const check = new Date(year, month - 1, d);
    if (check > today) break;
    if (check.getDay() === 0 || check.getDay() === 6) continue;
    const dateStr = check.toLocaleDateString('en-CA');
    const log     = dayLogMap[dateStr];
    const status  = log
      ? (log.is_cutting ? 'Cutting' : (log.status || 'Absent'))
      : 'Absent';
    records.push({ date: check, status });
  }

  studentAttendanceRecords.value = records;
}

// Format date for display (e.g., "March 3, 2026")
function formatRecordDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}
</script>

<style scoped>
.reports-container {
  padding: 0;
}

/* Subtitle Section */
.subtitle-section {
  margin-bottom: 18px;
}

.subtitle-text {
  font-family: "Poppins", sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

/* Filters */
.filters-card {
  background-color: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  padding: 16px;
  max-width: 420px;
  margin-bottom: 22px;
}

.filters-title {
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 10px 0;
}

.filters-row {
  display: flex;
  gap: 14px;
}

.filter-group {
  flex: 1;
}

.filter-label {
  display: block;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 6px;
}

.select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-icon {
  position: absolute;
  left: 10px;
  color: #6b7280;
  pointer-events: none;
}

.filter-select {
  width: 100%;
  padding: 10px 34px 10px 32px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  color: #374151;
  outline: none;
}

/* Custom Dropdown */
.custom-dropdown {
  position: relative;
  width: 100%;
}

.dropdown-trigger {
  width: 100%;
  padding: 10px 34px 10px 32px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  color: #374151;
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
}

.dropdown-icon {
  position: absolute;
  left: 10px;
  color: #6b7280;
}

.dropdown-text {
  flex: 1;
}

.dropdown-arrow {
  position: absolute;
  right: 10px;
  color: #6b7280;
  transition: transform 0.2s ease;
}

.dropdown-arrow.open {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  max-height: 200px;
  overflow-y: auto;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.dropdown-item {
  padding: 10px 12px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  color: #374151;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.dropdown-item:hover {
  background-color: #f3f4f6;
}

.dropdown-item.selected {
  background-color: #860108;
  color: white;
}

/* Scrollbar styling for dropdown */
.dropdown-menu::-webkit-scrollbar {
  width: 6px;
}

.dropdown-menu::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.dropdown-menu::-webkit-scrollbar-thumb {
  background: #860108;
  border-radius: 4px;
}

/* Charts */
.charts-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-bottom: 18px;
}

.chart-card {
  background: white;
  border-radius: 8px;
  border: 1px solid #f3f4f6;
  padding: 18px;
}

.chart-title {
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 12px 0;
}

.chart-content {
  display: flex;
  gap: 16px;
  align-items: center;
}

.donut-chart {
  position: relative;
  width: 180px;
  height: 180px;
}

.donut-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.donut-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.donut-number {
  font-family: "Poppins", sans-serif;
  font-size: 32px;
  font-weight: 800;
  color: #111827;
  line-height: 1;
}

.donut-label {
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  color: #6b7280;
}

.chart-legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-family: "Poppins", sans-serif;
  color: #374151;
}

.legend-color {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

.legend-color.green {
  background: #10b981;
}
.legend-color.yellow {
  background: #f59e0b;
}
.legend-color.red {
  background: #ef4444;
}
.legend-color.purple {
  background: #9333ea;
}

.attendance-rate {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #e5e7eb;
}

.rate-label {
  font-size: 10px;
  color: #6b7280;
  font-family: "Poppins", sans-serif;
}

.rate-value {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 18px;
  font-weight: 800;
  font-family: "Poppins", sans-serif;
  color: #111827;
}

.trend-icon {
  color: #10b981;
}

.rate-subtitle {
  font-size: 10px;
  color: #9ca3af;
  font-family: "Poppins", sans-serif;
}

.line-chart-container {
  height: 220px;
}

.line-chart {
  width: 100%;
  height: 100%;
}

/* Buttons */
.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}

.export-btn {
  padding: 10px 18px;
  background: white;
  color: #860108;
  border: 2px solid #860108;
  border-radius: 6px;
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.email-btn {
  padding: 10px 18px;
  background: #860108;
  color: white;
  border: none;
  border-radius: 6px;
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Table container like screenshot */
.summary-section {
  background-color: #e5e7eb;
  border: 2px solid #860108;
  border-radius: 16px;
  padding: 18px;
}

.summary-header {
  display: flex;
  justify-content: center;
  gap: 44px;
  flex-wrap: wrap;
  padding: 12px 10px 14px;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
}

.summary-item {
  display: flex;
  gap: 10px;
}

.summary-label {
  font-weight: 700;
  color: #111827;
}

.summary-value {
  font-weight: 800;
  color: #860108;
}

/* Table wrapper with fixed height */
.table-wrapper {
  background: white;
  border-radius: 8px;
  padding: 10px;
  height: 480px;
  display: flex;
  flex-direction: column;
}

.table-header {
  flex-shrink: 0;
}

.table-body {
  flex: 1;
  overflow-y: auto;
}

/* Scrollbar styling for table body */
.table-body::-webkit-scrollbar {
  width: 6px;
}

.table-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-body::-webkit-scrollbar-thumb {
  background: #860108;
  border-radius: 4px;
}

.header-table,
.body-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 10px;
  font-family: "Poppins", sans-serif;
  table-layout: fixed;
}

.header-table thead th {
  background: #f3f4f6;
  color: #860108;
  font-size: 11px;
  font-weight: 800;
  text-align: center;
  padding: 10px;
}

.body-table tbody td {
  text-align: center;
  padding: 10px;
  font-size: 11px;
  background: white;
}

.empty-row td {
  background: transparent;
}

.empty-cell {
  padding: 200px 18px !important;
  color: #9ca3af;
  font-weight: 700;
  text-align: center;
  height: 440px;
  vertical-align: middle;
}

/* Pagination */
.table-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 14px 0 0;
}

.page-nav,
.page-num {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

.page-nav:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-num.active {
  background: #860108;
  color: white;
  font-weight: 700;
}

.dots {
  color: #6b7280;
  font-size: 12px;
  font-family: "Poppins", sans-serif;
}

/* Responsive */
@media (max-width: 1024px) {
  .charts-section {
    grid-template-columns: 1fr;
  }
  .filters-row {
    flex-direction: column;
  }

  .chart-content {
    flex-direction: column;
    align-items: center;
  }

  .donut-chart {
    width: 150px;
    height: 150px;
  }

  .chart-legend {
    width: 100%;
    align-items: center;
  }
}

@media (max-width: 768px) {
  .filters-card {
    max-width: 100%;
    padding: 14px;
  }

  .charts-section {
    gap: 12px;
  }

  .chart-card {
    padding: 14px;
  }

  .donut-chart {
    width: 120px;
    height: 120px;
  }

  .donut-number {
    font-size: 24px;
  }

  .chart-legend {
    gap: 6px;
  }

  .legend-item {
    font-size: 10px;
  }

  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }

  .export-btn,
  .email-btn {
    width: 100%;
    justify-content: center;
  }

  .summary-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .summary-section {
    padding: 12px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 20px;
  }

  .filters-title {
    font-size: 11px;
  }

  .donut-chart {
    width: 100px;
    height: 100px;
  }

  .chart-title {
    font-size: 12px;
  }

  .header-table thead th,
  .body-table tbody td {
    padding: 8px;
    font-size: 10px;
  }

  .table-wrapper {
    height: 400px;
  }
}

/* Email Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-family: "Poppins", sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close:hover {
  color: #1f2937;
}

.modal-body {
  padding: 20px 24px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.form-label.required::after {
  content: " *";
  color: #ef4444;
}

.form-input.error,
.form-textarea.error {
  border-color: #ef4444;
}

.error-text {
  display: block;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  color: #ef4444;
  margin-top: 4px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  color: #374151;
  outline: none;
  box-sizing: border-box;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #860108;
}

.form-textarea {
  resize: none;
  min-height: 100px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
}

.cancel-btn {
  padding: 10px 20px;
  background: white;
  color: #6b7280;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.cancel-btn:hover {
  background: #f9fafb;
}

.send-btn {
  padding: 10px 20px;
  background: #860108;
  color: white;
  border: none;
  border-radius: 8px;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.send-btn:hover {
  background: #6b0a0a;
}

/* Email Sent Success Modal */
.success-modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  padding: 32px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.success-icon {
  margin-bottom: 16px;
}

.success-title {
  font-family: "Poppins", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 12px 0;
}

.success-message {
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  color: #6b7280;
  margin: 0 0 24px 0;
  line-height: 1.5;
}

.close-btn {
  padding: 10px 32px;
  background: #e5e7eb;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.close-btn:hover {
  background: #d1d5db;
}

@media (max-width: 768px) {
  .modal-content,
  .success-modal-content {
    margin: 20px;
    max-width: calc(100% - 40px);
  }
}

/* Student Link */
.student-link {
  color: #374151;
  text-decoration: none;
  font-weight: 500;
  cursor: pointer;
}

.student-link:hover {
  color: #860108;
  text-decoration: underline;
}

/* Student Attendance Modal */
.student-modal-content {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 450px;
  padding: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 2px solid #860108;
}

.student-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.student-modal-title {
  font-family: "Poppins", sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.student-name {
  color: #860108;
  font-weight: 700;
}

/* Summary Stats */
.student-summary-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.stat-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  border-radius: 8px;
  background: #f9fafb;
  border: 2px solid transparent;
}

.stat-box.present {
  border-color: #10b981;
  background: #d1fae5;
}

.stat-box.absent {
  border-color: #ef4444;
  background: #fee2e2;
}

.stat-box.late {
  border-color: #f59e0b;
  background: #fef3c7;
}

.stat-box.cutting {
  border-color: #9333ea;
  background: #f3e8ff;
}

.stat-number {
  font-family: "Poppins", sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  color: #6b7280;
  margin-top: 4px;
}

/* Attendance Records Section */
.attendance-records-section {
  border-top: 1px solid #e5e7eb;
  padding-top: 16px;
}

.records-title {
  font-family: "Poppins", sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 12px 0;
}

.attendance-records-list {
  max-height: 280px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attendance-records-list::-webkit-scrollbar {
  width: 6px;
}

.attendance-records-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.attendance-records-list::-webkit-scrollbar-thumb {
  background: #860108;
  border-radius: 4px;
}

.no-records {
  text-align: center;
  padding: 40px 20px;
  color: #9ca3af;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
}

.attendance-record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: #f9fafb;
  border-radius: 6px;
  border-left: 4px solid transparent;
}

.record-date {
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

.record-status {
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 4px;
  text-transform: capitalize;
}

.record-status.present {
  background: #d1fae5;
  color: #065f46;
  border-left-color: #10b981;
}

.record-status.absent {
  background: #fee2e2;
  color: #991b1b;
  border-left-color: #ef4444;
}

.record-status.late {
  background: #fef3c7;
  color: #92400e;
  border-left-color: #f59e0b;
}

.record-status.cutting {
  background: #f3e8ff;
  color: #6b21a8;
  border-left-color: #9333ea;
}

.attendance-record-item:has(.record-status.present) {
  border-left-color: #10b981;
}

.attendance-record-item:has(.record-status.absent) {
  border-left-color: #ef4444;
}

.attendance-record-item:has(.record-status.late) {
  border-left-color: #f59e0b;
}

.attendance-record-item:has(.record-status.cutting) {
  border-left-color: #9333ea;
}

@media (max-width: 768px) {
  .student-modal-content {
    margin: 20px;
    max-width: calc(100% - 40px);
    padding: 16px;
  }

  .student-summary-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .stat-number {
    font-size: 20px;
  }

  .attendance-records-list {
    max-height: 240px;
  }
}
</style>