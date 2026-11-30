// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const properties = {
  insp_no:  { type: 'string', minLength: 1, maxLength: 24 },
  con_no:   { type: 'string', minLength: 1, maxLength: 24 },
  inspdate: { type: 'string', format: 'date' },
  insptype: { type: 'string', enum: ['Routine', 'Verification'] },
  insp_by:  { type: 'string', minLength: 1, maxLength: 120 },
  findings: { type: 'string', minLength: 1, maxLength: 700 },
  verpct:   { type: ['number', 'null'], minimum: 0, maximum: 100 }
};

const { insp_no, ...updateProperties } = properties;

export const validateInspection = {
  body: {
    type: 'object',
    required: ['insp_no', 'con_no', 'inspdate', 'insptype', 'insp_by', 'findings'],
    additionalProperties: false,
    properties
  }
};

// PK comes from the URL; any insp_no in the body is stripped
export const validateInspectionUpdate = {
  body: {
    type: 'object',
    required: ['con_no', 'inspdate', 'insptype', 'insp_by', 'findings'],
    additionalProperties: false,
    properties: updateProperties
  }
};
