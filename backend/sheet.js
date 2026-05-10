const CONFIG = require('./config');
const { formatName, colIndexToLetter } = require('./helpers');

const centerAlign = { horizontal: 'center', vertical: 'middle' };
const thinBorder  = { style: 'thin' };
const cellBorder  = { top: thinBorder, left: thinBorder, bottom: thinBorder, right: thinBorder };

// WRITE HOLIDAY LETTERS DOWN A COLUMN
function writeHolidayColumn(sheet, colIdx, sectionFirstRow, rowCount) {
  const letters = 'HOLIDAY'.split('');
  for (let i = 0; i < rowCount; i++) {
    const cell  = sheet.getCell(sectionFirstRow + i, colIdx);
    cell.border = cellBorder;
    if (i < letters.length) {
      cell.value     = letters[i];
      cell.font      = { name: 'Arial', size: 9, bold: true };
      cell.alignment = centerAlign;
    } else {
      cell.value = null;
    }
  }
}

// WRITE NO CLASS LETTERS DOWN A COLUMN
function writeNoClassColumn(sheet, colIdx, sectionFirstRow, rowCount) {
  const letters = 'NO CLASSES'.split('');
  for (let i = 0; i < rowCount; i++) {
    const cell  = sheet.getCell(sectionFirstRow + i, colIdx);
    cell.border = cellBorder;
    if (i < letters.length) {
      cell.value     = letters[i];
      cell.font      = { name: 'Arial', size: 9, bold: true };
      cell.alignment = centerAlign;
    } else {
      cell.value = null;
    }
  }
}

// PLACE SHADE IMAGE HELPER
function placeShadeImage(sheet, rowNum, colIdx, filename) {
  let endCol = colIdx;
  const cell = sheet.getCell(rowNum, colIdx);
  if (cell.isMerged) {
    while (
      sheet.getCell(rowNum, endCol + 1).isMerged &&
      sheet.getCell(rowNum, endCol + 1).master.address === cell.master.address
    ) {
      endCol++;
    }
  }
  const imageId = sheet.workbook.addImage({ filename, extension: 'png' });
  sheet.addImage(imageId, {
    tl: { col: colIdx - 1, row: rowNum - 1 },
    br: { col: endCol,     row: rowNum },
    editAs: 'oneCell'
  });
}

// FILL ONE STUDENT ROW
function fillStudentRow(sheet, rowNum, index, student, monthNum, yearNum, attendanceMap, dayColMap, holidaySet, saturdaySet = new Set()) {
  const lastDay = new Date(yearNum, monthNum, 0).getDate();
  const row     = sheet.getRow(rowNum);

  const numCell     = row.getCell(CONFIG.col.number);
  numCell.value     = index + 1;
  numCell.font      = { name: 'Arial', size: 9 };
  numCell.alignment = centerAlign;

  const nameCell     = row.getCell(CONFIG.col.name);
  nameCell.value     = formatName(student.full_name);
  nameCell.font      = { name: 'Arial', size: 8 };
  nameCell.alignment = { horizontal: 'left', vertical: 'middle' };

  let presentCount = 0;
  let absentCount  = 0;
  let lateCount    = 0;
  let currentAbsentStreak = 0;
  let maxAbsentStreak = 0;
  const dailyPresent = {};

  for (let day = 1; day <= lastDay; day++) {
    const colIdx = dayColMap[day];
    if (!colIdx) continue;

    const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    if (holidaySet.has(dateStr)) continue;

    const cell     = row.getCell(colIdx);
    cell.font      = { name: 'Arial', size: 9 };
    cell.alignment = centerAlign;
    cell.border    = cellBorder;

    const dow = new Date(yearNum, monthNum - 1, day, 12).getDay();

    // Saturday with no class — leave blank, don't count
    if (dow === 6 && !saturdaySet.has(dateStr)) continue;

    const studentLogs = attendanceMap[student.student_id];
    const dayLog      = studentLogs?.[dateStr];

    if (!studentLogs || !dayLog) {
      // No tap — absent
      absentCount++;
      cell.value = 'X';
      currentAbsentStreak++;
      if (currentAbsentStreak > maxAbsentStreak) {
        maxAbsentStreak = currentAbsentStreak;
      }
    } else if (dayLog.status === 'cutting') {
      // Cutting — counts as present, place cutting shade
      presentCount++;
      dailyPresent[day] = true;
      placeShadeImage(sheet, rowNum, colIdx, 'cutting-shade.png');
      currentAbsentStreak = 0;
    } else {
      // Original tap-time logic for present/late
      const times  = dayLog.times.sort();
      const timeIn = times[0];

      presentCount++;
      dailyPresent[day] = true;
      currentAbsentStreak = 0;

      // Find true right-edge of merged cell
      let endCol = colIdx;
      if (cell.isMerged) {
        while (
          sheet.getCell(rowNum, endCol + 1).isMerged &&
          sheet.getCell(rowNum, endCol + 1).master.address === cell.master.address
        ) {
          endCol++;
        }
      }

      if (dayLog.status === 'late' || timeIn > CONFIG.lateTime) {
        lateCount++;
        placeShadeImage(sheet, rowNum, colIdx, 'late-shade.png');
      }
    }
  }

  // 3 lates = 1 absent
  const additionalAbsent = Math.floor(lateCount / 3);
  absentCount  += additionalAbsent;
  presentCount -= additionalAbsent;

  const absentCell      = row.getCell(CONFIG.col.absent);
  absentCell.value      = absentCount;
  absentCell.font       = { name: 'Arial', size: 9 };
  absentCell.alignment  = centerAlign;

  const presentCell     = row.getCell(CONFIG.col.present);
  presentCell.value     = presentCount;
  presentCell.font      = { name: 'Arial', size: 9 };
  presentCell.alignment = centerAlign;

  row.commit();
  return { presentCount, absentCount, dailyPresent, hasFiveConsecutiveAbsences: maxAbsentStreak >= 5 };
}


function buildSection(sheet, students, sectionFirstRow, templateRowCount, monthNum, yearNum, attendanceMap, dayColMap, holidaySet, saturdaySet = new Set()) {
  const diff = students.length - templateRowCount;

  if (diff < 0) {
    for (let i = students.length; i < templateRowCount; i++) {
      const row = sheet.getRow(sectionFirstRow + i);
      row.hidden = true;
      row.eachCell({ includeEmpty: false }, cell => { cell.value = null; });
      row.commit();
    }
  }

  // Write HOLIDAY and NO CLASS columns before filling student rows
  const visibleRowCount = Math.min(students.length, templateRowCount);
  for (const [day, colIdx] of Object.entries(dayColMap)) {
    const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(parseInt(day)).padStart(2, '0')}`;
    const dow     = new Date(yearNum, monthNum - 1, parseInt(day), 12).getDay();

    if (dow === 6 && !saturdaySet.has(dateStr)) {
      // Saturday with no class — write "NO CLASS" vertically
      writeNoClassColumn(sheet, colIdx, sectionFirstRow, visibleRowCount);
    } else if (holidaySet.has(dateStr)) {
      // Holiday — write "HOLIDAY" vertically
      writeHolidayColumn(sheet, colIdx, sectionFirstRow, visibleRowCount);
    }
  }

  const dailyPresentMap = {};
  let totalAbsent  = 0;
  let totalPresent = 0;
  let absent5DaysCount = 0;

  for (let i = 0; i < visibleRowCount; i++) {
    const result = fillStudentRow(
      sheet, sectionFirstRow + i, i, students[i],
      monthNum, yearNum, attendanceMap, dayColMap, holidaySet, saturdaySet
    );
    totalAbsent  += result.absentCount;
    totalPresent += result.presentCount;
    if (result.hasFiveConsecutiveAbsences) {
      absent5DaysCount++;
    }
    for (const day of Object.keys(result.dailyPresent)) {
      dailyPresentMap[day] = (dailyPresentMap[day] || 0) + 1;
    }
  }

  const summaryRow = sectionFirstRow + templateRowCount;
  return { dailyPresentMap, totalAbsent, totalPresent, summaryRow, absent5DaysCount };
}

// WRITE SECTION TOTAL ROW (male total / female total / combined)
function writeSummaryRow(sheet, rowNum, dailyPresentMap, totalAbsent, totalPresent, dayColMap) {
  const row = sheet.getRow(rowNum);

  for (const [day, colIdx] of Object.entries(dayColMap)) {
    const cell     = row.getCell(colIdx);
    cell.value     = dailyPresentMap[day] || 0;
    cell.font      = { name: 'Arial', size: 7 };
    cell.alignment = centerAlign;
  }

  const absentCell      = row.getCell(CONFIG.col.absent);
  absentCell.value      = totalAbsent;
  absentCell.font       = { name: 'Arial', size: 9, bold: true, underline: true };
  absentCell.alignment  = centerAlign;

  const presentCell     = row.getCell(CONFIG.col.present);
  presentCell.value     = totalPresent;
  presentCell.font      = { name: 'Arial', size: 9, bold: true, underline: true };
  presentCell.alignment = centerAlign;

  row.commit();
}

// WRITE SUMMARY TABLE
function writeSummaryTable(sheet, monthName, schoolDays, maleCount, femaleCount, absent5MaleCount, absent5FemaleCount) {
  const s  = CONFIG.rows.summaryStart;
  const sc = CONFIG.summaryCol;
  const o  = CONFIG.summaryOffset;

  const valueFont  = { name: 'Arial', size: 7 };
  const headerFont = { name: 'Arial', size: 7, bold: true };

  // Header
  const headerRow = s + o.header;
  sheet.getCell(headerRow, sc.label).value  = `Month: ${monthName.toUpperCase()}`;
  sheet.getCell(headerRow, sc.label).font   = headerFont;
  sheet.getCell(headerRow, sc.label2).value = `No. of Days of Classes: ${schoolDays}`;
  sheet.getCell(headerRow, sc.label2).font  = headerFont;

  // Row positions
  const enrolRow  = s + o.enrolment;
  const regRow    = s + o.registered;
  const pctEnrRow = s + o.pctEnrolment;
  const avgAttRow = s + o.avgAttendance;
  const pctAttRow = s + o.pctAttendance;
  const absent5Row = s + o.absent5Days;

  const maleCol   = colIndexToLetter(sc.male);
  const femaleCol = colIndexToLetter(sc.female);
  const totalCol  = colIndexToLetter(sc.total);

  // Enrolment
  sheet.getCell(enrolRow, sc.male).value    = maleCount;
  sheet.getCell(enrolRow, sc.female).value  = femaleCount;
  sheet.getCell(enrolRow, sc.male).numFmt   = '0';
  sheet.getCell(enrolRow, sc.female).numFmt = '0';
  sheet.getCell(enrolRow, sc.total).numFmt  = '0';

  // Registered Learners
  sheet.getCell(regRow, sc.male).value    = maleCount;
  sheet.getCell(regRow, sc.female).value  = femaleCount;
  sheet.getCell(regRow, sc.male).numFmt   = '0';
  sheet.getCell(regRow, sc.female).numFmt = '0';
  sheet.getCell(regRow, sc.total).numFmt  = '0';

  // Percentage of Enrolment (formula) 
  sheet.getCell(pctEnrRow, sc.male).value   = { formula: `${maleCol}${regRow}/${maleCol}${enrolRow}*100` };
  sheet.getCell(pctEnrRow, sc.female).value = { formula: `${femaleCol}${regRow}/${femaleCol}${enrolRow}*100` };
  sheet.getCell(pctEnrRow, sc.total).value  = { formula: `AVERAGE(${maleCol}${pctEnrRow}:${femaleCol}${pctEnrRow})` };

  // Average Daily Attendance (formula) 
  // References BB (present totals) at maleTotalRow / femaleTotalRow
  const presentCol     = colIndexToLetter(CONFIG.col.present);
  const maleTotalRow   = CONFIG.rows.maleTotalRow;
  const femaleTotalRow = CONFIG.rows.femaleTotalRow;

  sheet.getCell(avgAttRow, sc.male).value   = { formula: `${presentCol}${maleTotalRow}/${schoolDays}` };
  sheet.getCell(avgAttRow, sc.female).value = { formula: `${presentCol}${femaleTotalRow}/${schoolDays}` };
  sheet.getCell(avgAttRow, sc.total).value  = { formula: `SUM(${maleCol}${avgAttRow}:${femaleCol}${avgAttRow})` };

  // Percentage of Attendance (formula)
  sheet.getCell(pctAttRow, sc.male).value   = { formula: `(${maleCol}${avgAttRow}/${maleCol}${regRow})*100` };
  sheet.getCell(pctAttRow, sc.female).value = { formula: `(${femaleCol}${avgAttRow}/${femaleCol}${regRow})*100` };
  sheet.getCell(pctAttRow, sc.total).value  = { formula: `AVERAGE(${maleCol}${pctAttRow}:${femaleCol}${pctAttRow})` };

  // Students absent for 5 consecutive days 
  sheet.getCell(absent5Row, sc.male).value   = absent5MaleCount;
  sheet.getCell(absent5Row, sc.female).value = absent5FemaleCount;
  sheet.getCell(absent5Row, sc.total).value  = absent5MaleCount + absent5FemaleCount;
  sheet.getCell(absent5Row, sc.male).numFmt   = '0';
  sheet.getCell(absent5Row, sc.female).numFmt = '0';
  sheet.getCell(absent5Row, sc.total).numFmt  = '0';

  // Apply unified font + alignment to all value cells 
  const valueRows = [enrolRow, regRow, pctEnrRow, avgAttRow, pctAttRow, absent5Row];
  const valueCols = [sc.male, sc.female, sc.total];
  for (const r of valueRows) {
    for (const col of valueCols) {
      const cell     = sheet.getCell(r, col);
      cell.font      = valueFont;
      cell.alignment = centerAlign;
    }
  }

}

module.exports = {
  buildSection,
  writeSummaryRow,
  writeSummaryTable,
};