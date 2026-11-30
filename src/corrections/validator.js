// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const properties = {
  act_no:    { type: 'string', minLength: 1, maxLength: 24 },
  issue:     { type: 'string', minLength: 1, maxLength: 500 },
  due_date:  { type: 'string', format: 'date' },
  done_dt:   { type: ['string', 'null'], format: 'date' },
  close_dt:  { type: ['string', 'null'], format: 'date' },
  response:  { type: ['string', 'null'], maxLength: 500 },
  severity:  { type: 'string', minLength: 1, maxLength: 3 },
  actstat:   { type: 'string', minLength: 1, maxLength: 2 }
};

const { act_no, ...updateProperties } = properties;

export const validateCorrection = {
  body: {
    type: 'object',
    required: ['act_no', 'issue', 'due_date', 'severity', 'actstat'],
    additionalProperties: false,
    properties
  }
};

// PK comes from the URL; any act_no in the body is stripped
export const validateCorrectionUpdate = {
  body: {
    type: 'object',
    required: ['issue', 'due_date', 'severity', 'actstat'],
    additionalProperties: false,
    properties: updateProperties
  }
};
