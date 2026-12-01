
// i don't know if this is an actual design pettern
// but idk how else to do this safely

// store the query + associated column + the operator if necessary

// PROJECTS

export const projectFilters = {
  proj_no: {
    column: 'projects.proj_no',
    label: 'Project Reference',
    type: 'text'
  },
  projname: {
    column: 'projects.projname',
    operator: 'LIKE',
    label: 'Project Name',
    type: 'text'
  },
  worktype: {
    column: 'projects.worktype',
    label: 'Work Type',
    type: 'select',
    options: ['Drainage', 'Riverbank', 'Dike', 'Dredging']
  },
  location: {
    column: 'projects.location',
    operator: 'LIKE',
    label: 'Location',
    type: 'text'
  },
  muncode: {
    column: 'projects.muncode',
    label: 'Municipality',
    type: 'select',
    optionsSource: '/api/lookups/municipalities'
  },
  provcode: {
    column: 'projects.provcode',
    label: 'Province',
    type: 'select',
    optionsSource: '/api/lookups/provinces'
  },
  projstat: {
    column: 'projects.projstat',
    label: 'Project Status',
    type: 'select',
    optionsSource: '/api/lookups/project-statuses'
  },
  apprdate_min: {
    column: 'projects.apprdate',
    operator: '>=',
    label: 'Approval Date From',
    type: 'date'
  },
  apprdate_max: {
    column: 'projects.apprdate',
    operator: '<=',
    label: 'Approval Date To',
    type: 'date'
  },
  budget_min: {
    column: 'projects.budget',
    operator: '>=',
    label: 'Minimum Budget',
    type: 'number',
    min: 0,
    step: 0.01
  },
  budget_max: {
    column: 'projects.budget',
    operator: '<=',
    label: 'Maximum Budget',
    type: 'number',
    min: 0,
    step: 0.01
  }
};


// CONTRACTORS

export const contractorFilters = {
  cont_no: {
    column: 'contractors.cont_no',
    label: 'Contractor Reference',
    type: 'text'
  },
  contname: {
    column: 'contractors.contname',
    operator: 'LIKE',
    label: 'Contractor Name',
    type: 'text'
  },
  regref: {
    column: 'contractors.regref',
    operator: 'LIKE',
    label: 'Registration Reference',
    type: 'text'
  },
  address: {
    column: 'contractors.address',
    operator: 'LIKE',
    label: 'Address',
    type: 'text'
  },
  contact: {
    column: 'contractors.contact',
    operator: 'LIKE',
    label: 'Contact Person',
    type: 'text'
  },
  muncode: {
    column: 'contractors.muncode',
    label: 'Municipality',
    type: 'select',
    optionsSource: '/api/lookups/municipalities'
  },
  regdate_min: {
    column: 'contractors.regdate',
    operator: '>=',
    label: 'Registration Date From',
    type: 'date'
  },
  regdate_max: {
    column: 'contractors.regdate',
    operator: '<=',
    label: 'Registration Date To',
    type: 'date'
  }
};


// CONTRACTS

export const contractFilters = {
  con_no: {
    column: 'contracts.con_no',
    label: 'Contract Reference',
    type: 'text'
  },
  proj_no: {
    column: 'contracts.proj_no',
    label: 'Project Reference',
    type: 'text'
  },
  cont_no: {
    column: 'contracts.cont_no',
    label: 'Contractor Reference',
    type: 'text'
  },
  awarddt_min: {
    column: 'contracts.awarddt',
    operator: '>=',
    label: 'Award Date From',
    type: 'date'
  },
  awarddt_max: {
    column: 'contracts.awarddt',
    operator: '<=',
    label: 'Award Date To',
    type: 'date'
  },
  startdt_min: {
    column: 'contracts.startdt',
    operator: '>=',
    label: 'Start Date From',
    type: 'date'
  },
  startdt_max: {
    column: 'contracts.startdt',
    operator: '<=',
    label: 'Start Date To',
    type: 'date'
  },
  endplan_min: {
    column: 'contracts.endplan',
    operator: '>=',
    label: 'Planned End From',
    type: 'date'
  },
  endplan_max: {
    column: 'contracts.endplan',
    operator: '<=',
    label: 'Planned End To',
    type: 'date'
  },
  constat: {
    column: 'contracts.constat',
    label: 'Contract Status',
    type: 'select',
    optionsSource: '/api/lookups/contract-statuses'
  },
  amount_min: {
    column: 'contracts.amount',
    operator: '>=',
    label: 'Minimum Amount',
    type: 'number',
    min: 0,
    step: 0.01
  },
  amount_max: {
    column: 'contracts.amount',
    operator: '<=',
    label: 'Maximum Amount',
    type: 'number',
    min: 0,
    step: 0.01
  }
};


// PROGRESS

export const progressFilters = {
  con_no: {
    column: 'progress.con_no',
    label: 'Contract Reference',
    type: 'text'
  },
  rpt_no: {
    column: 'progress.rpt_no',
    label: 'Report Reference',
    type: 'text'
  },
  periodfr_min: {
    column: 'progress.periodfr',
    operator: '>=',
    label: 'Period From (Earliest)',
    type: 'date'
  },
  periodfr_max: {
    column: 'progress.periodfr',
    operator: '<=',
    label: 'Period From (Latest)',
    type: 'date'
  },
  periodto_min: {
    column: 'progress.periodto',
    operator: '>=',
    label: 'Period To (Earliest)',
    type: 'date'
  },
  periodto_max: {
    column: 'progress.periodto',
    operator: '<=',
    label: 'Period To (Latest)',
    type: 'date'
  },
  submitdt_min: {
    column: 'progress.submitdt',
    operator: '>=',
    label: 'Submission Date From',
    type: 'date'
  },
  submitdt_max: {
    column: 'progress.submitdt',
    operator: '<=',
    label: 'Submission Date To',
    type: 'date'
  },
  planpct_min: {
    column: 'progress.planpct',
    operator: '>=',
    label: 'Minimum Planned Progress (%)',
    type: 'number',
    min: 0,
    max: 100,
    step: 0.01
  },
  planpct_max: {
    column: 'progress.planpct',
    operator: '<=',
    label: 'Maximum Planned Progress (%)',
    type: 'number',
    min: 0,
    max: 100,
    step: 0.01
  },
  actpct_min: {
    column: 'progress.actpct',
    operator: '>=',
    label: 'Minimum Actual Progress (%)',
    type: 'number',
    min: 0,
    max: 100,
    step: 0.01
  },
  actpct_max: {
    column: 'progress.actpct',
    operator: '<=',
    label: 'Maximum Actual Progress (%)',
    type: 'number',
    min: 0,
    max: 100,
    step: 0.01
  }
};


// INSPECTIONS

export const inspectionFilters = {
  insp_no: {
    column: 'inspections.insp_no',
    label: 'Inspection Reference',
    type: 'text'
  },
  con_no: {
    column: 'inspections.con_no',
    label: 'Contract Reference',
    type: 'text'
  },
  insptype: {
    column: 'inspections.insptype',
    label: 'Inspection Type',
    type: 'select',
    options: ['Routine', 'Verification']
  },
  inspdate_min: {
    column: 'inspections.inspdate',
    operator: '>=',
    label: 'Inspection Date From',
    type: 'date'
  },
  inspdate_max: {
    column: 'inspections.inspdate',
    operator: '<=',
    label: 'Inspection Date To',
    type: 'date'
  },
  insp_by: {
    column: 'inspections.insp_by',
    operator: 'LIKE',
    label: 'Inspector',
    type: 'text'
  },
  findings: {
    column: 'inspections.findings',
    operator: 'LIKE',
    label: 'Findings',
    type: 'text'
  },
  verpct_min: {
    column: 'inspections.verpct',
    operator: '>=',
    label: 'Minimum Verified Progress (%)',
    type: 'number',
    min: 0,
    max: 100,
    step: 0.01
  },
  verpct_max: {
    column: 'inspections.verpct',
    operator: '<=',
    label: 'Maximum Verified Progress (%)',
    type: 'number',
    min: 0,
    max: 100,
    step: 0.01
  }
};


// CORRECTIVE ACTIONS

export const correctionFilters = {
  act_no: {
    column: 'corrections.act_no',
    label: 'Corrective Action Reference',
    type: 'text'
  },
  issue: {
    column: 'corrections.issue',
    operator: 'LIKE',
    label: 'Issue',
    type: 'text'
  },
  severity: {
    column: 'corrections.severity',
    label: 'Severity',
    type: 'select',
    optionsSource: '/api/lookups/severities'
  },
  actstat: {
    column: 'corrections.actstat',
    label: 'Status',
    type: 'select',
    optionsSource: '/api/lookups/correction-statuses'
  },
  due_date_min: {
    column: 'corrections.due_date',
    operator: '>=',
    label: 'Due Date From',
    type: 'date'
  },
  due_date_max: {
    column: 'corrections.due_date',
    operator: '<=',
    label: 'Due Date To',
    type: 'date'
  },
  done_dt_min: {
    column: 'corrections.done_dt',
    operator: '>=',
    label: 'Completed From',
    type: 'date'
  },
  done_dt_max: {
    column: 'corrections.done_dt',
    operator: '<=',
    label: 'Completed To',
    type: 'date'
  },
  close_dt_min: {
    column: 'corrections.close_dt',
    operator: '>=',
    label: 'Closed From',
    type: 'date'
  },
  close_dt_max: {
    column: 'corrections.close_dt',
    operator: '<=',
    label: 'Closed To',
    type: 'date'
  }
};


// ------------ REPORTS

// report 1

export const awardReportFilters = {
  dateFrom: {
    column: 'c.awarddt',
    label: 'Award Date From',
    type: 'date',
    required: true
  },
  dateTo: {
    column: 'c.awarddt',
    label: 'Award Date To',
    type: 'date',
    required: true
  },
  worktype: {
    column: 'p.worktype',
    label: 'Work Type',
    type: 'select',
    options: ['Drainage', 'Riverbank', 'Dike', 'Dredging'],
    required: true
  },
  minaward: {
    column: 'Award_Count',
    label: 'Minimum Award Count',
    type: 'number',
    min: 0,
    default: 0,
    required: true
  }
};

// report 2

export const contractorReportFilters = {
  dateFrom: {
    column: 'con.awarddt',
    label: 'Award Date From',
    type: 'date'
  },
  dateTo: {
    column: 'con.awarddt',
    label: 'Award Date To',
    type: 'date'
  },
  regDateTo: {
    column: 'c.regdate',
    label: 'Registration Date Until',
    type: 'date'
  },
  cont_no: {
    column: 'c.cont_no',
    label: 'Contractor',
    type: 'select',
    optionsSource: '/api/lookups/contractors'
  },
  contname: {
    column: 'c.contname',
    label: 'Contractor Name',
    type: 'text'
  },
  muncode: {
    column: 'c.muncode',
    label: 'Municipality',
    type: 'select',
    optionsSource: '/api/lookups/municipalities'
  },
  minContracts: {
    column: 'Contract_Count',
    label: 'Minimum Contract Count',
    type: 'number',
    min: 0,
    default: 0
  }
};

// report 3

export const progressReportFilters = {
  dateFrom: {
    column: 'p.submitdt',
    label: 'Submission Date From',
    type: 'date'
  },
  dateTo: {
    column: 'p.submitdt',
    label: 'Submission Date To',
    type: 'date'
  },
  con_no: {
    column: 'p.con_no',
    label: 'Contract',
    type: 'select',
    optionsSource: '/api/lookups/contracts'
  },
  rpt_no: {
    column: 'p.rpt_no',
    label: 'Report Reference',
    type: 'number'
  },
  proj_no: {
    column: 'pr.proj_no',
    label: 'Project',
    type: 'select',
    optionsSource: '/api/lookups/projects'
  },
  cont_no: {
    column: 'ct.cont_no',
    label: 'Contractor',
    type: 'select',
    optionsSource: '/api/lookups/contractors'
  },
  minPlan: {
    column: 'p.planpct',
    label: 'Minimum Planned Percentage',
    type: 'number',
    min: 0,
    max: 100
  },
  maxPlan: {
    column: 'p.planpct',
    label: 'Maximum Planned Percentage',
    type: 'number',
    min: 0,
    max: 100
  },
  minActual: {
    column: 'p.actpct',
    label: 'Minimum Actual Percentage',
    type: 'number',
    min: 0,
    max: 100
  },
  maxActual: {
    column: 'p.actpct',
    label: 'Maximum Actual Percentage',
    type: 'number',
    min: 0,
    max: 100
  }
};

export const correctionReportFilters = {
  dateFrom: {
    column: 'i.inspdate',
    label: 'Inspection Date From',
    type: 'date',
    required: true
  },
  dateTo: {
    column: 'i.inspdate',
    label: 'Inspection Date To',
    type: 'date',
    required: true
  },
  con_no: {
    column: 'i.con_no',
    label: 'Contract Reference',
    type: 'text'
  },
  proj_no: {
    column: 'con.proj_no',
    label: 'Project Reference',
    type: 'text'
  },
  severity: {
    column: 'cor.severity',
    label: 'Severity',
    type: 'select',
    options: [] // fill from ref_severity (value: severity_code, label: name)
  },
  actstat: {
    column: 'cor.actstat',
    label: 'Action State',
    type: 'select',
    options: [] // fill from ref_state (value: state_code, label: name)
  },
  minaction: {
    column: 'COUNT(DISTINCT cor.act_no)',
    label: 'Minimum Action Count',
    type: 'number',
    min: 0,
    default: 0,
    required: true
  }
};
