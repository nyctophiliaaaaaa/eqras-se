import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const useAttendanceStore = defineStore('attendance', () => {

  function formatDateStr(date) {
    const d = new Date(date)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  function getDayRange(date) {
    const str = formatDateStr(date)
    return {
      start: `${str}T00:00:00+08:00`,
      end:   `${str}T23:59:59+08:00`
    }
  }

  function formatTapTime(tapTime) {
    if (!tapTime) return '--:--'
    const d = new Date(tapTime)
    const hours = d.getHours()
    const minutes = String(d.getMinutes()).padStart(2, '0')
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const display = hours % 12 || 12
    return `${String(display).padStart(2, '0')}:${minutes} ${ampm}`
  }

  function getEffectiveStatus(log) {
    if (!log) return 'Absent'
    if (log.is_cutting) return 'Cutting'
    return log.status || 'Absent'
  }

  function isFutureDate(date) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const check = new Date(date)
    check.setHours(0, 0, 0, 0)
    return check > today
  }

  // Fetch students + their logs for a section on a given date
  async function getAttendanceRecords(sectionName, date) {
    if (!sectionName) return []

    const { data: students, error } = await supabase
      .from('students')
      .select('student_id, full_name, gender')
      .eq('section_name', sectionName)
      .order('gender')
      .order('full_name')

    if (error || !students) return []

    const dateStr = formatDateStr(date)

    if (isFutureDate(date)) {
      return students.map(s => ({
        id: s.student_id,
        studentName: s.full_name,
        gender: s.gender === 'M' ? 'Male' : 'Female',
        status: 'Absent',
        timeIn: '--:--',
        date: dateStr,
        logId: null
      }))
    }

    const { start, end } = getDayRange(date)
    const studentIds = students.map(s => s.student_id)

    const { data: logs } = await supabase
      .from('attendance_logs')
      .select('log_id, student_id, status, is_cutting, tap_time')
      .in('student_id', studentIds)
      .gte('tap_time', start)
      .lte('tap_time', end)
      .is('deleted_at', null)

    const logMap = {}
    const statusPriority = { 'Cutting': 4, 'Present': 3, 'Late': 2, 'Absent': 1 }
    logs?.forEach(l => {
      const existing = logMap[l.student_id]
      const newPriority = l.is_cutting ? 4 : (statusPriority[l.status] || 1)
      const existPriority = existing ? (existing.is_cutting ? 4 : (statusPriority[existing.status] || 1)) : 0
      if (newPriority > existPriority) logMap[l.student_id] = l
    })

    return students.map(s => {
      const log = logMap[s.student_id] || null
      const status = getEffectiveStatus(log)
      return {
        id: s.student_id,
        studentName: s.full_name,
        gender: s.gender === 'M' ? 'Male' : 'Female',
        status,
        timeIn: log ? formatTapTime(log.tap_time) : '--:--',
        date: dateStr,
        logId: log?.log_id || null
      }
    })
  }

  async function getStatsForSection(sectionName, date) {
    const records = await getAttendanceRecords(sectionName, date)
    return {
      totalStudents: records.length,
      present:  records.filter(r => r.status === 'Present').length,
      absent:   records.filter(r => r.status === 'Absent').length,
      late:     records.filter(r => r.status === 'Late').length,
      cutting:  records.filter(r => r.status === 'Cutting').length
    }
  }

  async function getStatsForAllSections(date) {
    const { start, end } = getDayRange(date)

    const [{ count: totalStudents }, { data: logs }] = await Promise.all([
      supabase.from('students').select('*', { count: 'exact', head: true }),
      supabase
        .from('attendance_logs')
        .select('student_id, status, is_cutting')
        .gte('tap_time', start)
        .lte('tap_time', end)
        .is('deleted_at', null)
    ])

    // One log per student (most recent wins if duplicates)
    const logMap = {}
    logs?.forEach(l => { logMap[l.student_id] = l })

    let present = 0, late = 0, cutting = 0, absentFromLog = 0
    Object.values(logMap).forEach(l => {
      const s = getEffectiveStatus(l)
      if (s === 'Present')  present++
      else if (s === 'Late')    late++
      else if (s === 'Cutting') cutting++
      else absentFromLog++
    })

    const total = totalStudents || 0
    const scanned = Object.keys(logMap).length
    const absent = total - scanned + absentFromLog

    return { totalStudents: total, present, absent, late, cutting }
  }

  // Weekly attendance count for the chart (10 weeks ending at the given date)
  async function getWeeklyData(sectionName, date) {
    const ref = date ? new Date(date) : new Date()
    const results = []

    for (let i = 9; i >= 0; i--) {
      const anchor = new Date(ref)
      anchor.setDate(ref.getDate() - i * 7)

      // Monday of that week
      const dow = anchor.getDay()
      const monday = new Date(anchor)
      monday.setDate(anchor.getDate() - (dow === 0 ? 6 : dow - 1))

      const friday = new Date(monday)
      friday.setDate(monday.getDate() + 4)

      const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      const startStr = `${fmt(monday)}T00:00:00+08:00`
      const endStr   = `${fmt(friday)}T23:59:59+08:00`

      let query = supabase
        .from('attendance_logs')
        .select('student_id')
        .gte('tap_time', startStr)
        .lte('tap_time', endStr)
        .is('deleted_at', null)
        .neq('status', 'Absent')
        .eq('is_cutting', false)

      if (sectionName) query = query.eq('section_snapshot', sectionName)

      const { data } = await query
      const unique = new Set(data?.map(l => l.student_id) || [])
      results.push(unique.size)
    }

    return results
  }

  // Update or insert a student's attendance status for a date
  async function updateRecordStatus(studentId, logId, date, sectionName, newStatus) {
    const isCutting = newStatus === 'Cutting'
    const dbStatus  = isCutting ? 'Present' : newStatus

    if (logId) {
      const { error } = await supabase
        .from('attendance_logs')
        .update({ status: dbStatus, is_cutting: isCutting })
        .eq('log_id', logId)
      if (error) throw error
      return null
    } else {
      const tapTime = `${formatDateStr(date)}T07:30:00+08:00`
      const { data: newLogId, error } = await supabase.rpc('insert_manual_attendance', {
        p_student_id: String(studentId),
        p_tap_time:   new Date(tapTime).toISOString(),
        p_section:    sectionName,
        p_status:     dbStatus,
        p_is_cutting: isCutting
      })
      if (error) throw error
      return { log_id: newLogId }
    }
  }

  // Insert a new scan log from QR scanner — status determined server-side by grade start_time
  async function insertScanLog(studentId, tapTime) {
    const { data, error } = await supabase.rpc('insert_qr_scan', {
      p_student_id: String(studentId),
      p_tap_time:   tapTime
    })
    return { data, error }
  }

  // Fetch all students + logs for a section in a given month (1-based month)
  async function getMonthlyData(sectionName, year, month) {
    if (!sectionName) return { students: [], logs: [] }

    const { data: students, error } = await supabase
      .from('students')
      .select('student_id, full_name, gender')
      .eq('section_name', sectionName)
      .order('gender')
      .order('full_name')

    if (error || !students || students.length === 0) return { students: [], logs: [] }

    const monthStr = String(month).padStart(2, '0')
    const daysInMonth = new Date(year, month, 0).getDate()
    const start = `${year}-${monthStr}-01T00:00:00+08:00`
    const end   = `${year}-${monthStr}-${String(daysInMonth).padStart(2, '0')}T23:59:59+08:00`

    const { data: logs } = await supabase
      .from('attendance_logs')
      .select('student_id, status, is_cutting, tap_time')
      .in('student_id', students.map(s => s.student_id))
      .gte('tap_time', start)
      .lte('tap_time', end)
      .is('deleted_at', null)

    return { students, logs: logs || [] }
  }

  function formatDateKey(date) {
    return formatDateStr(date)
  }

  return {
    getAttendanceRecords,
    getStatsForSection,
    getStatsForAllSections,
    getWeeklyData,
    updateRecordStatus,
    insertScanLog,
    getMonthlyData,
    formatDateKey,
    isFutureDate
  }
})
