const ExcelJS = require('exceljs');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const CONFIG = require('./config');
const { sortBySurname, buildDayColMap, countSchoolDays, selectSf2Template } = require('./helpers');
const { buildSection, writeSummaryRow, writeSummaryTable } = require('./sheet');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY
);

const centerAlign = { horizontal: 'center', vertical: 'middle' };

async function generateSF2(month, year) {
  const monthNum  = parseInt(month);
  const yearNum   = parseInt(year);
  const lastDay   = new Date(yearNum, monthNum, 0).getDate();
  const monthName = new Date(yearNum, monthNum - 1, 1)
    .toLocaleString('default', { month: 'long' });
  console.log(`Generating SF2 for the month of ${monthName}...`);

  // Fetch holidays
  const startDate = `${yearNum}-${String(monthNum).padStart(2, '0')}-01`;
  const endDate   = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const { data: holidayRows } = await supabase
    .from('holidays')
    .select('date, name, type')
    .gte('date', startDate)
    .lte('date', endDate);

  const holidaySet = new Set(holidayRows?.map(h => h.date) ?? []);

  // Fetch students 
  const { data: allStudents, error: studentError } = await supabase
    .from('students')
    .select('*');

  if (studentError) {
    throw studentError;
  }

  const males   = sortBySurname(allStudents.filter(s => s.gender === 'M'));
  const females = sortBySurname(allStudents.filter(s => s.gender === 'F'));

// Fetch attendance
  const startDateTime = `${yearNum}-${String(monthNum).padStart(2, '0')}-01T00:00:00+08:00`;
  const endDateTime   = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}T23:59:59+08:00`;

  const { data: logs } = await supabase
    .from('attendance_logs')
    .select('student_id, tap_time, status, is_cutting')
    .gte('tap_time', startDateTime)
    .lte('tap_time', endDateTime)
    .neq('status', 'Absent')
    .is('deleted_at', null)
    .limit(10000);

  const attendanceMap = {};
  const saturdaySet   = new Set();

  // Priority: cutting(4) > Present(3) > Late(2) — same as frontend getAttendanceRecords
  const statusPriority = { cutting: 4, Present: 3, Late: 2 };
  const bestLogMap = {}; // { studentId: { dateStr: bestLog } }

  logs?.forEach(log => {
    const rawTime = log.tap_time.includes('Z') || log.tap_time.includes('+') ? log.tap_time : log.tap_time + 'Z';
    const tapDate = new Date(rawTime);
    const date    = tapDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
    const weekday = tapDate.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', weekday: 'short' });

    if (weekday === 'Sat') saturdaySet.add(date);

    if (!bestLogMap[log.student_id]) bestLogMap[log.student_id] = {};

    const existing = bestLogMap[log.student_id][date];
    const newPri   = log.is_cutting ? 4 : (statusPriority[log.status] || 1);
    const existPri = !existing ? 0 : (existing.is_cutting ? 4 : (statusPriority[existing.status] || 1));
    if (newPri > existPri) bestLogMap[log.student_id][date] = log;
  });

  // Build attendanceMap from deduplicated best-log-per-student-per-day
  Object.entries(bestLogMap).forEach(([studentId, dateMap]) => {
    attendanceMap[studentId] = {};
    Object.entries(dateMap).forEach(([date, log]) => {
      const rawTime = log.tap_time.includes('Z') || log.tap_time.includes('+') ? log.tap_time : log.tap_time + 'Z';
      const time   = new Date(rawTime).toLocaleTimeString('en-GB', { timeZone: 'Asia/Manila' });
      const status = log.is_cutting ? 'cutting' : log.status === 'Late' ? 'late' : null;
      attendanceMap[studentId][date] = { status, times: [time] };
    });
  });

  // Build dayColMap and schoolDays AFTER saturdaySet is known
  const dayColMap  = buildDayColMap(monthNum, yearNum, saturdaySet);
  const schoolDays = countSchoolDays(monthNum, yearNum, holidaySet, saturdaySet);

  // Load Template
  const templateFile = selectSf2Template(monthNum, yearNum);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(templateFile);
  const sheet = workbook.getWorksheet(1);

  // Write date numbers (row 10) 
  CONFIG.dayCols.forEach(({ col }) => {
    sheet.getRow(CONFIG.rows.dates).getCell(col).value = null;
  });
  for (const [day, colIdx] of Object.entries(dayColMap)) {
    const cell     = sheet.getRow(CONFIG.rows.dates).getCell(colIdx);
    cell.value     = parseInt(day);
    cell.font      = { name: 'Arial', size: 9 };
    cell.alignment = centerAlign;
  }
  sheet.getRow(CONFIG.rows.dates).commit();

  // Write school header
  const hFont   = { name: 'Arial', size: 8 };
  const setCell = (addr, value) => {
    const cell     = sheet.getCell(addr);
    cell.value     = value;
    cell.font      = hFont;
    cell.alignment = centerAlign;
  };
  setCell(CONFIG.header.schoolName, CONFIG.school.name);
  setCell(CONFIG.header.schoolId,   CONFIG.school.id);
  setCell(CONFIG.header.district,   CONFIG.school.district);
  setCell(CONFIG.header.division,   CONFIG.school.division);
  setCell(CONFIG.header.region,     CONFIG.school.region);
  setCell(CONFIG.header.monthOf,    monthName);

  // Male section
  const maleResult = buildSection(
    sheet, males,
    CONFIG.rows.maleStart, CONFIG.rows.maleCount,
    monthNum, yearNum, attendanceMap, dayColMap, holidaySet, saturdaySet
  );
  writeSummaryRow(
    sheet, maleResult.summaryRow,
    maleResult.dailyPresentMap, maleResult.totalAbsent, maleResult.totalPresent,
    dayColMap
  );

  // Female section
  const femaleResult = buildSection(
    sheet, females,
    CONFIG.rows.femaleStart, CONFIG.rows.femaleCount,
    monthNum, yearNum, attendanceMap, dayColMap, holidaySet, saturdaySet
  );
  writeSummaryRow(
    sheet, femaleResult.summaryRow,
    femaleResult.dailyPresentMap, femaleResult.totalAbsent, femaleResult.totalPresent,
    dayColMap
  );

  // Combined total row 
  const combinedDaily = {};
  for (const day of Object.keys(dayColMap)) {
    combinedDaily[day] =
      (maleResult.dailyPresentMap[day]   || 0) +
      (femaleResult.dailyPresentMap[day] || 0);
  }
  writeSummaryRow(
    sheet, CONFIG.rows.combinedRow,
    combinedDaily,
    maleResult.totalAbsent  + femaleResult.totalAbsent,
    maleResult.totalPresent + femaleResult.totalPresent,
    dayColMap
  );

  // Summary table 
  writeSummaryTable(
    sheet,
    monthName,
    schoolDays,
    males.length,
    females.length,
    maleResult.absent5DaysCount,
    femaleResult.absent5DaysCount
  );

  const buffer = await workbook.xlsx.writeBuffer();
  console.log(`SF2_${monthName}_${yearNum}.xlsx generated`);
  return buffer;
}

module.exports = { generateSF2 };