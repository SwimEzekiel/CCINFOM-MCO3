export const EMPTY_HEADER = {
  title: '',
  description: '',
  key: '',
  editable: false,
  columns: [],
  fields: [],
  filters: []
};

export const TABS = [
  // resources
  { name: 'Projects', route: '/api/projects' },
  { name: 'Contractors', route: '/api/contractors' },
  { name: 'Contracts', route: '/api/contracts' },
  { name: 'Progress', route: '/api/progress' },
  { name: 'Inspections', route: '/api/inspections' },
  { name: 'Corrective Actions', route: '/api/corrective-actions' },

  // reports
  { name: 'Project & Contract Admin', route: '/api/reports/1' },
  { name: 'Contractor Registration & Awards', route: '/api/reports/2' },
  { name: 'Progress Comparison', route: '/api/reports/3' },
  { name: 'Inspections & Corrections', route: '/api/reports/4' }
];
