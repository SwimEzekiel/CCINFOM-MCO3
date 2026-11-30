// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const properties = {
  con_no:   { type: 'string', minLength: 1, maxLength: 24 },
  rpt_no:   { type: 'string', minLength: 1, maxLength: 20 },
  periodfr: { type: 'string', format: 'date' },
  periodto: { type: 'string', format: 'date' },
  submitdt: { type: 'string', format: 'date' },
  planpct:  { type: 'number', minimum: 0, maximum: 100 },
  actpct:   { type: 'number', minimum: 0, maximum: 100 },
  remarks:  { type: ['string', 'null'], maxLength: 500 }
};

const { con_no, rpt_no, ...updateProperties } = properties;

export const validateProgress = {
  body: {
    type: 'object',
    required: ['con_no', 'rpt_no', 'periodfr', 'periodto', 'submitdt', 'planpct', 'actpct'],
    additionalProperties: false,
    properties
  }
};

// Composite PK comes from the URL; con_no / rpt_no in the body are stripped
export const validateProgressUpdate = {
  body: {
    type: 'object',
    required: ['periodfr', 'periodto', 'submitdt', 'planpct', 'actpct'],
    additionalProperties: false,
    properties: updateProperties
  }
};
