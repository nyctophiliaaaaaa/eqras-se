const CONFIG = require('./config');

// full_name is stored as "LASTNAME, FIRSTNAME MIDDLENAME" — reformat to "LASTNAME, FIRSTNAME, MIDDLENAME"
function formatName(fullName) {
  const commaIdx = fullName.indexOf(',');
  if (commaIdx === -1) return fullName.trim().toUpperCase();

  const lastName = fullName.slice(0, commaIdx).trim();
  const rest     = fullName.slice(commaIdx + 1).trim().split(/\s+/).filter(Boolean);
  if (rest.length === 0) return lastName.toUpperCase();

  const middleName = rest[rest.length - 1];
  const firstName  = rest.slice(0, rest.length - 1).join(' ');

  if (!firstName) return `${lastName}, ${middleName}`.toUpperCase();
  return `${lastName}, ${firstName}, ${middleName}`.toUpperCase();
}

function getSurname(fullName) {
  const commaIdx = fullName.indexOf(',');
  if (commaIdx !== -1) return fullName.slice(0, commaIdx).trim().toUpperCase();
  return fullName.trim().split(' ').pop().toUpperCase();
}

function sortBySurname(students) {
  return [...students].sort((a, b) =>
    getSurname(a.full_name).localeCompare(getSurname(b.full_name))
  );
}

// Date / calendar helpers
function buildDayColMap(monthNum, yearNum) {
  const lastDay = new Date(yearNum, monthNum, 0).getDate();
  const map = {}; 
  const firstDayOfWeek = new Date(yearNum, monthNum - 1, 1).getDay();

  // Calculate starting offset (Mon=0, Tue=1, etc.)
  let labelIdx = (firstDayOfWeek === 0) ? 0 : firstDayOfWeek - 1;
  if (firstDayOfWeek === 6) labelIdx = 5; // Start at first Saturday slot

  for (let day = 1; day <= lastDay; day++) {
    const dow = new Date(yearNum, monthNum - 1, day).getDay();

    if (dow === 0) continue; // Skip Sundays only

    // Every Mon, Tue, Wed, Thu, Fri, AND Sat gets a column
    if (dow >= 1 && dow <= 6) {
      if (CONFIG.dayCols[labelIdx]) {
        map[day] = CONFIG.dayCols[labelIdx].col;
        labelIdx++;
      }
    }
  }
  return map;
}

// Counts actual school days — excludes Sundays, holidays, and Saturdays with no class
function countSchoolDays(monthNum, yearNum, holidaySet, saturdaySet = new Set()) {
  const lastDay = new Date(yearNum, monthNum, 0).getDate();
  let count = 0;
  for (let day = 1; day <= lastDay; day++) {
    const dow     = new Date(yearNum, monthNum - 1, day, 12).getDay();
    const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (dow === 0) continue;                                   // skip Sundays
    if (dow === 6 && !saturdaySet.has(dateStr)) continue;      // skip Saturdays with no class
    if (holidaySet.has(dateStr)) continue;                     // skip holidays
    count++;
  }
  return count;
}

function selectSf2Template(monthNum, yearNum) {
  const firstDay = new Date(yearNum, monthNum - 1, 1).getDay();
  const lastDay = new Date(yearNum, monthNum, 0).getDate();

  if (firstDay === 6 && lastDay === 31) {
    return CONFIG.templates.modified;
  }

  return CONFIG.templates.standard;
}

// Excel address helpers

function colIndexToLetter(colIndex) {
  let letter = '';
  while (colIndex > 0) {
    const mod = (colIndex - 1) % 26;
    letter    = String.fromCharCode(65 + mod) + letter;
    colIndex  = Math.floor((colIndex - 1) / 26);
  }
  return letter;
}

function cellAddr(colIndex, rowNum) {
  return `${colIndexToLetter(colIndex)}${rowNum}`;
}

module.exports = {
  formatName,
  getSurname,
  sortBySurname,
  buildDayColMap,
  countSchoolDays,
  selectSf2Template,
  colIndexToLetter,
  cellAddr,
};