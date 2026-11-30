// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const properties = {
  con_no:   { type: 'string', minLength: 1, maxLength: 24 },
  proj_no:  { type: 'string', minLength: 1, maxLength: 20 },
  cont_no:  { type: 'string', minLength: 1, maxLength: 16 },
  awarddt:  { type: 'string', format: 'date' },
  startdt:  { type: 'string', format: 'date' },
  endplan:  { type: 'string', format: 'date' },
  amount:   { type: 'number', exclusiveMinimum: 0 },
  endact:   { type: ['string', 'null'], format: 'date' },
  siteeng:  { type: 'string', minLength: 1, maxLength: 120 },
  constat:  { type: 'string', minLength: 1, maxLength: 1 }
};

const { con_no, ...updateProperties } = properties;

export const validateContract = {
  body: {
    type: 'object',
    required: [
      'con_no', 'proj_no', 'cont_no', 'awarddt', 'startdt',
      'endplan', 'amount', 'siteeng', 'constat'
    ],
    additionalProperties: false,
    properties
  }
};

// PK comes from the URL; any con_no in the body is stripped
export const validateContractUpdate = {
  body: {
    type: 'object',
    required: [
      'proj_no', 'cont_no', 'awarddt', 'startdt',
      'endplan', 'amount', 'siteeng', 'constat'
    ],
    additionalProperties: false,
    properties: updateProperties
  }
};
