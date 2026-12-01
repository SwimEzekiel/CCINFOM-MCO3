// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/


// change later
export const validateProject = {
  body: {
    type: 'object',
    required: ['projname', 'worktype', 'location', 'scope', 'apprdate', 'budget', 'muncode', 'provcode', 'projstat'],
    additionalProperties: false,
    properties: {
      projname:  { type: 'string', minLength: 1, maxLength: 180 },
      worktype:  { type: 'string', enum: ['Drainage', 'Riverbank', 'Dike', 'Dredging'] },
      location:  { type: 'string', minLength: 1, maxLength: 200 },
      scope:     { type: 'string', minLength: 1, maxLength: 500 },
      apprdate:  { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      budget:    { type: 'number', exclusiveMinimum: 0, maximum: 99999999999999.99 },
      compdate:  { type: ['string', 'null'], pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      accptref:  { type: ['string', 'null'], maxLength: 60 },
      muncode:   { type: 'string', minLength: 1, maxLength: 12 },
      provcode:  { type: 'string', minLength: 1, maxLength: 12 },
      projstat:  { type: 'string', minLength: 1, maxLength: 2 }
    }
  }
};
