const CONFIG = {
  lateTime:     '08:00:00',
  templates: {
    standard: 'SF2_Template.xlsx',
    modified: 'SF2_Template(Modified).xlsx',
  },
  templateFile: 'SF2_Template.xlsx',

  // School header cell addresses 
  header: {
    schoolName: 'G3',
    schoolId:   'T3',
    district:   'AG3',
    division:   'AR3',
    region:     'BC3',
    monthOf:    'AY7',
  },

  // School info — edit these
  school: {
    name:     'Emmaus Christian Schools, Inc.',
    id:       123456,
    district: 'Valenzuela City',
    division: 'Valenzuela City',
    region:   'NCR',
  },

  // Attendance grid column positions (1-based) 
  col: {
    number:  1,
    name:    3,
    absent:  52,  // AZ
    present: 54,  // BB
  },

  // Row layout
  // Only edit maleStart, maleCount, femaleCount.
  // Everything else derives automatically.
  rows: {
    dates:       10,
    dayLabels:   11,
    maleStart:   12,
    maleCount:   40,
    femaleCount: 40,

    get maleTotalRow()   { return this.maleStart + this.maleCount; },
    get femaleStart()    { return this.maleTotalRow + 1; },
    get femaleTotalRow() { return this.femaleStart + this.femaleCount; },
    get combinedRow()    { return this.femaleTotalRow + 1; },
    get summaryStart()   { return this.combinedRow + 2; },
  },

  // Summary table column positions (1-based)
  // AZ=52, BC=55, BE=57, BG=59, BH=60
  summaryCol: {
    label:  52,  
    label2: 55, 
    male:   57,  
    female: 59,  
    total:  60,  
  },

  // Summary table row offsets from summaryStart 
  summaryOffset: {
    header:         0,   // Month label + No. of Days
    colHeaders:     2,   // M / F / TOTAL headers
    enrolment:      3,   // Enrolment as of 1st Friday of October
    lateEnrolment:  5,   // Late enrolment during the month
    beyondCutoff:   7,   // (beyond cut-off)
    registered:     9,   // Registered Learners as of end of month
    endOfMonth1:    11,  // "end of month" label
    pctEnrolment:   13,  // Percentage of Enrolment as of end of month
    endOfMonth2:    15,  // "end of month" label
    avgAttendance:  17,  // Average Daily Attendance
    pctAttendance:  19,  // Percentage of Attendance for the month
    absent5Days:    20,  // Number of students absent for 5 consecutive days
    nlpa:           21,  // NLPA
    transferredOut: 23,  // Transferred out
    transferredIn:  26,  // Transferred in
  },

  // Day column map (confirmed from template row 11) 
  dayCols: [
    { col: 8,  label: 'M'  },
    { col: 10, label: 'T'  },
    { col: 11, label: 'W'  },
    { col: 12, label: 'TH' },
    { col: 13, label: 'F'  },
    { col: 14, label: 'S'  },
    { col: 16, label: 'M'  },
    { col: 17, label: 'T'  },
    { col: 18, label: 'W'  },
    { col: 19, label: 'TH' },
    { col: 20, label: 'F'  },
    { col: 22, label: 'S'  },
    { col: 23, label: 'M'  },
    { col: 25, label: 'T'  },
    { col: 27, label: 'W'  },
    { col: 29, label: 'TH' },
    { col: 30, label: 'F'  },
    { col: 31, label: 'S'  },
    { col: 33, label: 'M'  },
    { col: 34, label: 'T'  },
    { col: 37, label: 'W'  },
    { col: 38, label: 'TH' },
    { col: 39, label: 'F'  },
    { col: 40, label: 'S'  },
    { col: 42, label: 'M'  },
    { col: 43, label: 'T'  },
    { col: 44, label: 'W'  },
    { col: 45, label: 'TH' },
    { col: 47, label: 'F'  },
    { col: 50, label: 'S'  },
    { col: 51, label: 'M'  },
  ],
};

module.exports = CONFIG;