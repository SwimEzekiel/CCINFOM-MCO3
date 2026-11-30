
// i don't know if this is an actual design pettern
// but idk how else to do this safely

// store the query + associated column + the operator if necessary

export const projectFilters = {
  proj_no:     { column: 'proj_no' },
  projname:    { column: 'projname', operator: 'LIKE' },
  worktype:    { column: 'worktype' },
  scope:       { column: 'scope', operator: 'LIKE' },
  location:    { column: 'location', operator: 'LIKE' },
  muncode:     { column: 'muncode' },
  provcode:    { column: 'provcode' },
  projstat:    { column: 'projstat' },

  apprdate_min: { column: 'apprdate', operator: '>=' },
  apprdate_max: { column: 'apprdate', operator: '<=' },
  budget_min:   { column: 'budget', operator: '>=' },
  budget_max:   { column: 'budget', operator: '<=' }
};

export const contractorFilters = {
  cont_no:  { column: 'cont_no' },
  contname: { column: 'contname', operator: 'LIKE' },
  regref:   { column: 'regref', operator: 'LIKE' },
  address:  { column: 'address', operator: 'LIKE' },
  contact:  { column: 'contact', operator: 'LIKE' },
  phone:    { column: 'phone', operator: 'LIKE' },
  muncode:  { column: 'muncode' },

  regdate_min: { column: 'regdate', operator: '>=' },
  regdate_max: { column: 'regdate', operator: '<=' }
};

export const contractFilters = {
  con_no:  { column: 'con_no' },
  proj_no: { column: 'proj_no' },
  cont_no: { column: 'cont_no' },
  siteeng: { column: 'siteeng', operator: 'LIKE' },
  constat: { column: 'constat' },

  awarddt_min: { column: 'awarddt', operator: '>=' },
  awarddt_max: { column: 'awarddt', operator: '<=' },
  startdt_min: { column: 'startdt', operator: '>=' },
  startdt_max: { column: 'startdt', operator: '<=' },
  endplan_min: { column: 'endplan', operator: '>=' },
  endplan_max: { column: 'endplan', operator: '<=' },
  endact_min:  { column: 'endact', operator: '>=' },
  endact_max:  { column: 'endact', operator: '<=' },
  amount_min:  { column: 'amount', operator: '>=' },
  amount_max:  { column: 'amount', operator: '<=' }
};

export const progressFilters = {
  con_no:  { column: 'con_no' },
  rpt_no:  { column: 'rpt_no' },
  remarks: { column: 'remarks', operator: 'LIKE' },

  periodfr_min: { column: 'periodfr', operator: '>=' },
  periodfr_max: { column: 'periodfr', operator: '<=' },
  periodto_min: { column: 'periodto', operator: '>=' },
  periodto_max: { column: 'periodto', operator: '<=' },
  submitdt_min: { column: 'submitdt', operator: '>=' },
  submitdt_max: { column: 'submitdt', operator: '<=' },
  planpct_min:  { column: 'planpct', operator: '>=' },
  planpct_max:  { column: 'planpct', operator: '<=' },
  actpct_min:   { column: 'actpct', operator: '>=' },
  actpct_max:   { column: 'actpct', operator: '<=' }
};

export const inspectionFilters = {
  insp_no:  { column: 'insp_no' },
  con_no:   { column: 'con_no' },
  insptype: { column: 'insptype' },
  insp_by:  { column: 'insp_by', operator: 'LIKE' },
  findings: { column: 'findings', operator: 'LIKE' },

  inspdate_min: { column: 'inspdate', operator: '>=' },
  inspdate_max: { column: 'inspdate', operator: '<=' },
  verpct_min:   { column: 'verpct', operator: '>=' },
  verpct_max:   { column: 'verpct', operator: '<=' }
};

export const correctionFilters = {
  act_no:   { column: 'act_no' },
  issue:    { column: 'issue', operator: 'LIKE' },
  response: { column: 'response', operator: 'LIKE' },
  severity: { column: 'severity' },
  actstat:  { column: 'actstat' },

  due_date_min: { column: 'due_date', operator: '>=' },
  due_date_max: { column: 'due_date', operator: '<=' },
  done_dt_min:  { column: 'done_dt', operator: '>=' },
  done_dt_max:  { column: 'done_dt', operator: '<=' },
  close_dt_min: { column: 'close_dt', operator: '>=' },
  close_dt_max: { column: 'close_dt', operator: '<=' }
};
