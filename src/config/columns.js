// Column keys MUST match the SQL aliases (the `AS ...` names) exactly.
// Order here = display order in the UI.

export const projectColumns = [
  { key: 'project_name', label: 'Project Name' },
  { key: 'project_no', label: 'Project Reference' },
  { key: 'work_type', label: 'Work Type' },
  { key: 'location', label: 'Location' },
  { key: 'scope', label: 'Scope of Work' },
  { key: 'municipality', label: 'Municipality' },
  { key: 'province', label: 'Province' },
  { key: 'approval_date', label: 'Approval Date' },
  { key: 'budget', label: 'Budget (PHP)' },
  { key: 'completion_date', label: 'Completion Date' },
  { key: 'acceptance_reference', label: 'Acceptance Reference' },
  { key: 'status', label: 'Status' }
];

export const contractorColumns = [
  { key: 'contractor', label: 'Contractor Name' },
  { key: 'contractor_no', label: 'Contractor Reference' },
  { key: 'registration_reference', label: 'Registration Reference' },
  { key: 'address', label: 'Address' },
  { key: 'contact_person', label: 'Contact Person' },
  { key: 'phone', label: 'Phone' },
  { key: 'registration_date', label: 'Registration Date' },
  { key: 'municipality', label: 'Municipality' }
];

export const contractColumns = [
  { key: 'project_name', label: 'Project Name' },
  { key: 'contract_no', label: 'Contract Reference' },
  { key: 'project_no', label: 'Project Reference' },
  { key: 'contractor_no', label: 'Contractor Reference' },
  { key: 'contractor', label: 'Contractor Name' },
  { key: 'award_date', label: 'Award Date' },
  { key: 'start_date', label: 'Start Date' },
  { key: 'planned_end', label: 'Planned End Date' },
  { key: 'actual_end', label: 'Actual End Date' },
  { key: 'contract_amount', label: 'Contract Amount (PHP)' },
  { key: 'site_engineer', label: 'Site Engineer' },
  { key: 'status', label: 'Contract Status' }
];

export const progressColumns = [
  { key: 'project_name', label: 'Project Name' },
  { key: 'contract_no', label: 'Contract Reference' },
  { key: 'project_no', label: 'Project Reference' },
  { key: 'contractor', label: 'Contractor Name' },
  { key: 'report_no', label: 'Report Reference' },
  { key: 'period_from', label: 'Period From' },
  { key: 'period_to', label: 'Period To' },
  { key: 'submitted', label: 'Submission Date' },
  // the query already appends '%', so no "(%)" in the labels
  { key: 'planned', label: 'Planned Progress' },
  { key: 'actual', label: 'Actual Progress' },
  { key: 'remarks', label: 'Remarks' }
];

export const inspectionColumns = [
  { key: 'project_name', label: 'Project Name' },
  { key: 'inspection_no', label: 'Inspection Reference' },
  { key: 'contract_no', label: 'Contract Reference' },
  { key: 'project_no', label: 'Project Reference' },
  { key: 'contractor', label: 'Contractor Name' },
  { key: 'inspection_date', label: 'Inspection Date' },
  { key: 'inspection_type', label: 'Inspection Type' },
  { key: 'inspector', label: 'Inspector' },
  { key: 'findings', label: 'Findings' },
  { key: 'verified_progress', label: 'Verified Progress' },
  { key: 'weather', label: 'Weather' },
  { key: 'site_access', label: 'Site Access' },
  { key: 'correction_no', label: 'Corrective Action Reference' },
  { key: 'verdict', label: 'Verdict' },
  { key: 'evidence_reference', label: 'Evidence Reference' }
];

export const correctionColumns = [
  { key: 'issue', label: 'Issue' },
  { key: 'correction_no', label: 'Corrective Action Reference' },
  { key: 'due_date', label: 'Due Date' },
  { key: 'completed_date', label: 'Date Completed' },
  { key: 'closed_date', label: 'Date Closed' },
  { key: 'response', label: 'Contractor Response' },
  { key: 'severity', label: 'Severity' },
  { key: 'status', label: 'Status' },
  { key: 'inspection_no', label: 'Inspection Reference' },
  { key: 'project_no', label: 'Project Reference' },
  { key: 'project_name', label: 'Project Name' },
  { key: 'contract_no', label: 'Contract Reference' }
];
