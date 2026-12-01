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


// ---------------------- REPORTS

// Report 1: Project Contract Awards

export const awardReportColumns = [
  { key: 'Project_Name',             label: 'Project Name' },
  { key: 'Project_Reference',        label: 'Project Reference' },
  { key: 'Work_Type',                label: 'Work Type' },
  { key: 'Current_Status',           label: 'Current Status' },
  { key: 'Current_Budget',           label: 'Current Budget (PHP)',        type: 'currency' },
  { key: 'Award_Count',              label: 'Award Count',                 type: 'integer' },
  { key: 'Distinct_Contractors',     label: 'Distinct Contractors',        type: 'integer' },
  { key: 'Summed_Contract_Amounts',  label: 'Total Contract Amount (PHP)', type: 'currency' }
];

export const contractorReportColumns = [
  { key: 'Contractor_Name',         label: 'Contractor Name' },
  { key: 'Contractor_Reference',    label: 'Contractor Reference' },
  { key: 'Municipality_Code',       label: 'Municipality Code' },
  { key: 'Municipality_Name',       label: 'Municipality' },
  { key: 'Contract_Count',          label: 'Contract Count',              type: 'integer' },
  { key: 'Distinct_Project_Count',  label: 'Distinct Project Count',      type: 'integer' },
  { key: 'Total_Awarded_Amount',    label: 'Total Awarded Amount (PHP)',  type: 'currency' }
];

export const progressReportColumns = [
  { key: 'Project_Name',             label: 'Project Name' },
  { key: 'Contract_Reference',       label: 'Contract Reference' },
  { key: 'Report_Reference',         label: 'Report Reference' },
  { key: 'Project_Reference',        label: 'Project Reference' },
  { key: 'Contractor',               label: 'Contractor' },
  { key: 'Reporting_Period_From',    label: 'Period From',             type: 'date' },
  { key: 'Reporting_Period_To',      label: 'Period To',               type: 'date' },
  { key: 'Submission_Date',          label: 'Submission Date',         type: 'date' },
  { key: 'Planned_Percentage',       label: 'Planned (%)',             type: 'number' },
  { key: 'Actual_Percentage',        label: 'Actual (%)',              type: 'number' },
  { key: 'Planned_Difference',       label: 'Difference (%)',          type: 'number' },
  { key: 'Remarks',                  label: 'Remarks' }
];



// Report 4: Routine Inspection Corrections
// Keys match the aliases returned by getReport4().

export const correctionReportColumns = [
  { key: 'Project_Name',                        label: 'Project Name' },
  { key: 'Contract_Reference',                  label: 'Contract Reference' },
  { key: 'Project_Reference',                   label: 'Project Reference' },
  { key: 'Severity_Code',                       label: 'Severity Code' },
  { key: 'Severity_Name',                       label: 'Severity' },
  { key: 'Action_State_Code',                   label: 'Action State Code' },
  { key: 'Action_State_Name',                   label: 'Action State' },
  { key: 'Action_Count',                        label: 'Action Count',                       type: 'integer' },
  { key: 'Originating_Routine_Inspection_Count', label: 'Originating Routine Inspections',   type: 'integer' }
];
