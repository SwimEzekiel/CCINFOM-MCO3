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



export const TABS = [
  // resources
  { name: 'Projects', route: '/api/projects', filters: PROJECT_FILTERS },
  { name: 'Contracts', route: '/api/contracts' },
  { name: 'Contractors', route: '/api/contractors' },
  { name: 'Progress', route: '/api/progress' },
  { name: 'Inspections', route: '/api/inspections' },
  { name: 'Corrective actions', route: '/api/corrective-actions' },

  // reports
  { name: 'Project & Contract Admin', route: '/api/reports/1' },
  { name: 'Contractor Registration & Awards', route: '/api/reports/2' },
  { name: 'Progress Comparison', route: '/api/reports/3' },
  { name: 'Inspections & Corrections', route: '/api/reports/4' }
];
