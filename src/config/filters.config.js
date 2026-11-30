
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
