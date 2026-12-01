// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const VALID_SEVERITIES = new Set(['MIN', 'MOD', 'MAJ']);
const VALID_STATES = new Set(['OP', 'IP', 'RD', 'CL']);

const properties = {
  insp_no:   { type: ['string', 'null'], minLength: 1, maxLength: 24 },
  issue:     { type: 'string', minLength: 1, maxLength: 500 },
  due_date:  { type: 'string', format: 'date' },
  done_dt:   { type: ['string', 'null'], format: 'date' },
  close_dt:  { type: ['string', 'null'], format: 'date' },
  response:  { type: ['string', 'null'], maxLength: 500 },
  severity:  { type: 'string', minLength: 1, maxLength: 3 },
  actstat:   { type: 'string', minLength: 1, maxLength: 2 }
};

const { act_no, ...updateProperties } = properties;

export function validateCorrectionBusinessRules(body) {
  if (!VALID_SEVERITIES.has(body.severity)) {
    const err = new Error('Invalid severity code. Expected MIN, MOD, or MAJ.');
    err.statusCode = 400;
    throw err;
  }

  if (!VALID_STATES.has(body.actstat)) {
    const err = new Error('Invalid correction status. Expected OP, IP, RD, or CL.');
    err.statusCode = 400;
    throw err;
  }

  const doneDt = body.done_dt || null;
  const closeDt = body.close_dt || null;
  const response = typeof body.response === 'string' ? body.response.trim() : '';

  if (body.actstat === 'OP' || body.actstat === 'IP') {
    if (doneDt !== null) {
      const err = new Error('Completed date (done_dt) must be empty while status is Open or InProgress.');
      err.statusCode = 400;
      throw err;
    }
    if (closeDt !== null) {
      const err = new Error('Closed date (close_dt) must be empty unless status is Closed.');
      err.statusCode = 400;
      throw err;
    }
  }

  if (body.actstat === 'RD') {
    if (!doneDt || !response) {
      const err = new Error('ReportedDone requires both a completed date (done_dt) and a contractor response.');
      err.statusCode = 400;
      throw err;
    }
    if (closeDt !== null) {
      const err = new Error('Closed date (close_dt) must be empty while status is ReportedDone.');
      err.statusCode = 400;
      throw err;
    }
  }

  if (body.actstat === 'CL') {
    if (!doneDt || !response || !closeDt) {
      const err = new Error('Closed requires completed date (done_dt), contractor response, and closed date (close_dt).');
      err.statusCode = 400;
      throw err;
    }
    if (closeDt <= doneDt) {
      const err = new Error('Closed date (close_dt) must be later than completed date (done_dt).');
      err.statusCode = 400;
      throw err;
    }
  }
}

export const validateCorrection = {
  body: {
    type: 'object',
    required: ['issue', 'due_date', 'severity', 'actstat'],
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
