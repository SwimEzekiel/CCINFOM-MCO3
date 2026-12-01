// field names for the input/update

export const projectFields = [
  {
    key: 'projname',
    label: 'Project Name',
    type: 'text',
    required: true
  },
  {
    key: 'worktype',
    label: 'Work Type',
    type: 'select',
    required: true,
    options: ['Drainage', 'Riverbank', 'Dike', 'Dredging']
  },
  {
    key: 'location',
    label: 'Location',
    type: 'text',
    required: true
  },
  {
    key: 'scope',
    label: 'Scope of Work',
    type: 'textarea',
    required: true
  },
  {
    key: 'apprdate',
    label: 'Approval Date',
    type: 'date',
    required: true
  },
  {
    key: 'budget',
    label: 'Budget',
    type: 'number',
    required: true,
    min: 0,
    step: 0.01
  },
  {
    key: 'compdate',
    label: 'Completion Date',
    type: 'date',
    required: false
  },
  {
    key: 'accptref',
    label: 'Acceptance Reference',
    type: 'text',
    required: false
  },
  {
    key: 'muncode',
    label: 'Municipality',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/municipalities'
  },
  {
    key: 'provcode',
    label: 'Province',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/provinces'
  },
  {
    key: 'projstat',
    label: 'Project Status',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/project-statuses'
  }
];

export const contractorFields = [
  {
    key: 'contname',
    label: 'Contractor Name',
    type: 'text',
    required: true
  },
  {
    key: 'regref',
    label: 'Registration Reference',
    type: 'text',
    required: false
  },
  {
    key: 'address',
    label: 'Address',
    type: 'text',
    required: true
  },
  {
    key: 'contact',
    label: 'Contact Person',
    type: 'text',
    required: true
  },
  {
    key: 'phone',
    label: 'Phone',
    type: 'text',
    required: false
  },
  {
    key: 'regdate',
    label: 'Registration Date',
    type: 'date',
    required: true
  },
  {
    key: 'muncode',
    label: 'Municipality',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/municipalities'
  }
];

export const contractFields = [
  {
    key: 'proj_no',
    label: 'Project',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/projects'
  },
  {
    key: 'cont_no',
    label: 'Contractor',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/contractors'
  },
  {
    key: 'awarddt',
    label: 'Award Date',
    type: 'date',
    required: true
  },
  {
    key: 'startdt',
    label: 'Start Date',
    type: 'date',
    required: true
  },
  {
    key: 'endplan',
    label: 'Planned End Date',
    type: 'date',
    required: true
  },
  {
    key: 'amount',
    label: 'Contract Amount (PHP)',
    type: 'number',
    required: true,
    min: 0,
    step: 0.01
  },
  {
    key: 'endact',
    label: 'Actual End Date',
    type: 'date',
    required: false
  },
  {
    key: 'siteeng',
    label: 'Site Engineer',
    type: 'text',
    required: true
  },
  {
    key: 'constat',
    label: 'Contract Status',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/contract-statuses'
  }
];

export const progressFields = [
  {
    key: 'con_no',
    label: 'Contract',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/contracts'
  },
  {
    key: 'periodfr',
    label: 'Period From',
    type: 'date',
    required: true
  },
  {
    key: 'periodto',
    label: 'Period To',
    type: 'date',
    required: true
  },
  {
    key: 'submitdt',
    label: 'Submission Date',
    type: 'date',
    required: true
  },
  {
    key: 'planpct',
    label: 'Planned Progress (%)',
    type: 'number',
    required: true,
    min: 0,
    max: 100,
    step: 0.01
  },
  {
    key: 'actpct',
    label: 'Actual Progress (%)',
    type: 'number',
    required: true,
    min: 0,
    max: 100,
    step: 0.01
  },
  {
    key: 'remarks',
    label: 'Remarks',
    type: 'textarea',
    required: false
  }
];

export const inspectionFields = [
  {
    key: 'con_no',
    label: 'Contract',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/contracts'
  },
  {
    key: 'inspdate',
    label: 'Inspection Date',
    type: 'date',
    required: true
  },
  {
    key: 'insptype',
    label: 'Inspection Type',
    type: 'select',
    required: true,
    options: ['Routine', 'Verification']
  },
  {
    key: 'insp_by',
    label: 'Inspector',
    type: 'text',
    required: true
  },
  {
    key: 'findings',
    label: 'Findings',
    type: 'textarea',
    required: true
  },
  {
    key: 'verpct',
    label: 'Verified Progress (%)',
    type: 'number',
    required: false,
    min: 0,
    max: 100,
    step: 0.01,
    showWhen: {
      insptype: 'Verification'
    }
  },
  {
    key: 'weather',
    label: 'Weather',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/weather',
    showWhen: {
      insptype: 'Routine'
    }
  },
  {
    key: 'access',
    label: 'Site Access',
    type: 'select',
    required: true,
    options: ['Open', 'Restricted', 'Unavailable'],
    showWhen: {
      insptype: 'Routine'
    }
  },
  {
    key: 'act_no',
    label: 'Corrective Action',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/corrective-actions',
    showWhen: {
      insptype: 'Verification'
    }
  },
  {
    key: 'evidref',
    label: 'Evidence Reference',
    type: 'text',
    required: true,
    showWhen: {
      insptype: 'Verification'
    }
  },
  {
    key: 'verdict',
    label: 'Verdict',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/verdicts',
    showWhen: {
      insptype: 'Verification'
    }
  }
];

export const correctionFields = [
  {
    key: 'issue',
    label: 'Issue',
    type: 'textarea',
    required: true
  },
  {
    key: 'due_date',
    label: 'Due Date',
    type: 'date',
    required: true
  },
  {
    key: 'done_dt',
    label: 'Date Completed',
    type: 'date',
    required: false
  },
  {
    key: 'close_dt',
    label: 'Date Closed',
    type: 'date',
    required: false
  },
  {
    key: 'response',
    label: 'Contractor Response',
    type: 'textarea',
    required: false
  },
  {
    key: 'severity',
    label: 'Severity',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/severities'
  },
  {
    key: 'actstat',
    label: 'Status',
    type: 'select',
    required: true,
    optionsSource: '/api/lookups/correction-statuses'
  }
];
