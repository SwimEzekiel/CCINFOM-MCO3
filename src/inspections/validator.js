// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const properties = {
  insp_no: { type: 'string', minLength: 1, maxLength: 24 },
  weather: { type: 'string', minLength: 1, maxLength: 1 },
  access:  { type: 'string', enum: ['Open', 'Restricted', 'Unavailable'] }
};

const { insp_no, ...updateProperties } = properties;

export const validateRoutineInsp = {
  body: {
    type: 'object',
    required: ['insp_no', 'weather', 'access'],
    additionalProperties: false,
    properties
  }
};

// PK comes from the URL; any insp_no in the body is stripped
export const validateRoutineInspUpdate = {
  body: {
    type: 'object',
    required: ['weather', 'access'],
    additionalProperties: false,
    properties: updateProperties
  }
};
