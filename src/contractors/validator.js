// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const properties = {
  cont_no:  { type: 'string', minLength: 1, maxLength: 16 },
  contname: { type: 'string', minLength: 1, maxLength: 150 },
  regref:   { type: ['string', 'null'], maxLength: 60 },
  address:  { type: 'string', minLength: 1, maxLength: 200 },
  contact:  { type: 'string', minLength: 1, maxLength: 120 },
  phone:    { type: ['string', 'null'], maxLength: 30 },
  regdate:  { type: 'string', format: 'date' },
  muncode:  { type: 'string', minLength: 1, maxLength: 12 }
};

const { cont_no, ...updateProperties } = properties;

export const validateContractor = {
  body: {
    type: 'object',
    required: ['cont_no', 'contname', 'address', 'contact', 'regdate', 'muncode'],
    additionalProperties: false,
    properties
  }
};

// PK comes from the URL; any cont_no in the body is stripped
export const validateContractorUpdate = {
  body: {
    type: 'object',
    required: ['contname', 'address', 'contact', 'regdate', 'muncode'],
    additionalProperties: false,
    properties: updateProperties
  }
};
