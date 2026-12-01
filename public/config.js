export const EMPTY_HEADER = {
  title: '',
  description: '',
  key: '',
  editable: false,
  columns: [],
  filters: []
};

// FILTERS PER TAB

export const PROJECT_FILTERS = [
  { key: 'proj_no', label: 'Project number', type: 'text' },
  { key: 'projname', label: 'Project name', type: 'text' },
  { key: 'worktype', label: 'Work type', type: 'text' },
  { key: 'scope', label: 'Scope', type: 'text' },
  { key: 'location', label: 'Location', type: 'text' },
  { key: 'muncode', label: 'Municipality code', type: 'text' },
  { key: 'provcode', label: 'Province code', type: 'text' },
  { key: 'projstat', label: 'Project status', type: 'text' },

  { key: 'apprdate_min', label: 'Approval date from', type: 'date' },
  { key: 'apprdate_max', label: 'Approval date to', type: 'date' },

  { key: 'budget_min', label: 'Minimum budget', type: 'number', min: 0 },
  { key: 'budget_max', label: 'Maximum budget', type: 'number', min: 0 }
];

export const CONTRACT_FILTERS = [
  { key: 'con_no', label: 'Contract number', type: 'text' },
  { key: 'proj_no', label: 'Project number', type: 'text' },
  { key: 'cont_no', label: 'Contractor number', type: 'text' },
  { key: 'siteeng', label: 'Site engineer', type: 'text' },
  { key: 'constat', label: 'Contract status', type: 'text' },

  { key: 'awarddt_min', label: 'Award date from', type: 'date' },
  { key: 'awarddt_max', label: 'Award date to', type: 'date' },
  { key: 'startdt_min', label: 'Start date from', type: 'date' },
  { key: 'startdt_max', label: 'Start date to', type: 'date' },
  { key: 'endplan_min', label: 'Planned end from', type: 'date' },
  { key: 'endplan_max', label: 'Planned end to', type: 'date' },
  { key: 'endact_min', label: 'Actual end from', type: 'date' },
  { key: 'endact_max', label: 'Actual end to', type: 'date' },

  { key: 'amount_min', label: 'Minimum amount', type: 'number', min: 0 },
  { key: 'amount_max', label: 'Maximum amount', type: 'number', min: 0 }
];

export const CONTRACTOR_FILTERS = [
  { key: 'cont_no', label: 'Contractor number', type: 'text' },
  { key: 'contname', label: 'Contractor name', type: 'text' },
  { key: 'regref', label: 'Registration reference', type: 'text' },
  { key: 'address', label: 'Address', type: 'text' },
  { key: 'contact', label: 'Contact person', type: 'text' },
  { key: 'phone', label: 'Phone', type: 'text' },
  { key: 'muncode', label: 'Municipality code', type: 'text' },

  { key: 'regdate_min', label: 'Registered from', type: 'date' },
  { key: 'regdate_max', label: 'Registered to', type: 'date' }
];

export const PROGRESS_FILTERS = [
  { key: 'con_no', label: 'Contract number', type: 'text' },
  { key: 'rpt_no', label: 'Report number', type: 'text' },
  { key: 'remarks', label: 'Remarks', type: 'text' },

  { key: 'periodfr_min', label: 'Period start from', type: 'date' },
  { key: 'periodfr_max', label: 'Period start to', type: 'date' },
  { key: 'periodto_min', label: 'Period end from', type: 'date' },
  { key: 'periodto_max', label: 'Period end to', type: 'date' },
  { key: 'submitdt_min', label: 'Submitted from', type: 'date' },
  { key: 'submitdt_max', label: 'Submitted to', type: 'date' },

  { key: 'planpct_min', label: 'Min planned %', type: 'number', min: 0, max: 100 },
  { key: 'planpct_max', label: 'Max planned %', type: 'number', min: 0, max: 100 },
  { key: 'actpct_min', label: 'Min actual %', type: 'number', min: 0, max: 100 },
  { key: 'actpct_max', label: 'Max actual %', type: 'number', min: 0, max: 100 }
];

export const INSPECTION_FILTERS = [
  { key: 'insp_no', label: 'Inspection number', type: 'text' },
  { key: 'con_no', label: 'Contract number', type: 'text' },
  { key: 'insptype', label: 'Inspection type (Routine / Verification)', type: 'text' },
  { key: 'insp_by', label: 'Inspected by', type: 'text' },
  { key: 'findings', label: 'Findings', type: 'text' },

  { key: 'inspdate_min', label: 'Inspection date from', type: 'date' },
  { key: 'inspdate_max', label: 'Inspection date to', type: 'date' },

  { key: 'verpct_min', label: 'Min verified %', type: 'number', min: 0, max: 100 },
  { key: 'verpct_max', label: 'Max verified %', type: 'number', min: 0, max: 100 }
];

export const CORRECTIVE_ACTION_FILTERS = [
  { key: 'act_no', label: 'Action number', type: 'text' },
  { key: 'issue', label: 'Issue', type: 'text' },
  { key: 'response', label: 'Response', type: 'text' },
  { key: 'severity', label: 'Severity', type: 'text' },
  { key: 'actstat', label: 'Action status', type: 'text' },

  { key: 'due_date_min', label: 'Due from', type: 'date' },
  { key: 'due_date_max', label: 'Due to', type: 'date' },
  { key: 'done_dt_min', label: 'Done from', type: 'date' },
  { key: 'done_dt_max', label: 'Done to', type: 'date' },
  { key: 'close_dt_min', label: 'Closed from', type: 'date' },
  { key: 'close_dt_max', label: 'Closed to', type: 'date' }
];

// labels

export const PROJECT_COLUMN_LABELS = {
  project_no: 'Project No.',
  project_name: 'Project Name',
  work_type: 'Work Type',
  location: 'Location',
  municipality: 'Municipality',
  province: 'Province',
  approval_date: 'Approval Date',
  budget: 'Budget',
  completion_date: 'Completion Date',
  acceptance_reference: 'Acceptance Reference',
  status: 'Project Status'
};

export const CONTRACT_COLUMN_LABELS = {
  contract_no: 'Contract No.',
  project_no: 'Project No.',
  project_name: 'Project Name',
  contractor_no: 'Contractor No.',
  contractor: 'Contractor',
  award_date: 'Award Date',
  start_date: 'Start Date',
  planned_end: 'Planned End Date',
  actual_end: 'Actual End Date',
  contract_amount: 'Contract Amount',
  site_engineer: 'Site Engineer',
  status: 'Contract Status'
};

export const CONTRACTOR_COLUMN_LABELS = {
  contractor_no: 'Contractor No.',
  contractor: 'Contractor Name',
  registration_reference: 'Registration Reference',
  address: 'Address',
  contact_person: 'Contact Person',
  phone: 'Phone',
  registration_date: 'Registration Date',
  municipality: 'Municipality'
};

export const PROGRESS_COLUMN_LABELS = {
  contract_no: 'Contract No.',
  project_no: 'Project No.',
  project_name: 'Project Name',
  contractor: 'Contractor',
  report_no: 'Report No.',
  period_from: 'Period From',
  period_to: 'Period To',
  submitted: 'Submitted Date',
  planned: 'Planned Progress',
  actual: 'Actual Progress',
  remarks: 'Remarks'
};

export const INSPECTION_COLUMN_LABELS = {
  inspection_no: 'Inspection No.',
  contract_no: 'Contract No.',
  project_no: 'Project No.',
  project_name: 'Project Name',
  contractor: 'Contractor',
  inspection_date: 'Inspection Date',
  inspection_type: 'Inspection Type',
  inspector: 'Inspector',
  findings: 'Findings',
  verified_progress: 'Verified Progress',
  weather: 'Weather',
  site_access: 'Site Access',
  correction_no: 'Correction No.',
  verdict: 'Verdict',
  evidence_reference: 'Evidence Reference'
};

export const CORRECTIVE_ACTION_COLUMN_LABELS = {
  correction_no: 'Correction No.',
  issue: 'Issue',
  due_date: 'Due Date',
  completed_date: 'Completed Date',
  closed_date: 'Closed Date',
  response: 'Response',
  severity: 'Severity',
  status: 'Status',
  inspection_no: 'Inspection No.',
  project_no: 'Project No.',
  project_name: 'Project Name',
  contract_no: 'Contract No.'
};

export const TABS = [
  // resources
  {
    name: 'Projects',
    route: '/api/projects',
    filters: PROJECT_FILTERS,
    columnLabels: PROJECT_COLUMN_LABELS
  },
  {
    name: 'Contractors',
    route: '/api/contractors',
    filters: CONTRACTOR_FILTERS,
    columnLabels: CONTRACTOR_COLUMN_LABELS
  },
  {
    name: 'Contracts',
    route: '/api/contracts',
    filters: CONTRACT_FILTERS,
    columnLabels: CONTRACT_COLUMN_LABELS
  },
  {
    name: 'Progress',
    route: '/api/progress',
    filters: PROGRESS_FILTERS,
    columnLabels: PROGRESS_COLUMN_LABELS
  },
  {
    name: 'Inspections',
    route: '/api/inspections',
    filters: INSPECTION_FILTERS,
    columnLabels: INSPECTION_COLUMN_LABELS
  },
  {
    name: 'Corrective actions',
    route: '/api/corrective-actions',
    filters: CORRECTIVE_ACTION_FILTERS,
    columnLabels: CORRECTIVE_ACTION_COLUMN_LABELS
  },

  // reports
  { name: 'Project & Contract Admin', route: '/api/reports/1' },
  { name: 'Contractor Registration & Awards', route: '/api/reports/2' },
  { name: 'Progress Comparison', route: '/api/reports/3' },
  { name: 'Inspections & Corrections', route: '/api/reports/4' }
];
