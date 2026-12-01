// https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

const VALID_INSPTYPES = ['Routine', 'Verification'];
const VALID_WEATHER = ['C', 'O', 'L', 'H'];
const VALID_ACCESS = ['Open', 'Restricted', 'Unavailable'];
const VALID_VERDICTS = ['SA', 'FW', 'NV'];

function todayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function nonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function hasValue(val) {
  return val !== undefined && val !== null && String(val).trim() !== '';
}

const properties = {
  con_no:   { type: 'string', minLength: 1, maxLength: 24 },
  inspdate: { type: 'string', format: 'date' },
  insptype: { type: 'string', enum: VALID_INSPTYPES },
  insp_by:  { type: 'string', minLength: 1, maxLength: 120 },
  findings: { type: 'string', minLength: 1, maxLength: 700 },
  verpct:   { type: ['number', 'null'], minimum: 0, maximum: 100 },

  // Routine inspection subtype fields
  weather:  { type: ['string', 'null'], enum: [...VALID_WEATHER, null] },
  access:   { type: ['string', 'null'], enum: [...VALID_ACCESS, null] },

  // Verification inspection subtype fields
  act_no:   { type: ['string', 'null'], maxLength: 24 },
  verdict:  { type: ['string', 'null'], enum: [...VALID_VERDICTS, null] },
  evidref:  { type: ['string', 'null'], maxLength: 60 }
};

const { insp_no, ...updateProperties } = properties;

export const validateInspection = {
  body: {
    type: 'object',
    required: ['con_no', 'inspdate', 'insptype', 'insp_by', 'findings'],
    additionalProperties: false,
    properties
  }
};

export const validateInspectionUpdate = {
  body: {
    type: 'object',
    required: ['con_no', 'inspdate', 'insptype', 'insp_by', 'findings'],
    additionalProperties: false,
    properties: updateProperties
  }
};

export function validateInspectionPayload(body) {
  const errors = [];
  const today = todayIsoDate();

  if (!nonEmptyString(body.con_no)) {
    errors.push('con_no must not be blank.');
  }
  if (!nonEmptyString(body.insp_by)) {
    errors.push('insp_by must not be blank.');
  }
  if (!nonEmptyString(body.findings)) {
    errors.push('findings must not be blank.');
  }
  if (body.inspdate && body.inspdate > today) {
    errors.push('inspdate cannot be a future date.');
  }

  if (body.insptype === 'Routine') {
    if (!VALID_WEATHER.includes(body.weather)) {
      errors.push('Routine inspections require weather to be Clear, Overcast, LightRain, or HeavyRain.');
    }
    if (!VALID_ACCESS.includes(body.access)) {
      errors.push('Routine inspections require access to be Open, Restricted, or Unavailable.');
    }
    if (hasValue(body.act_no) || hasValue(body.verdict) || hasValue(body.evidref)) {
      errors.push('Routine inspections cannot include verification fields (act_no, verdict, evidref).');
    }
  } else if (body.insptype === 'Verification') {
    if (!nonEmptyString(body.act_no)) {
      errors.push('Verification inspections require act_no.');
    }
    if (!VALID_VERDICTS.includes(body.verdict)) {
      errors.push('Verification inspections require verdict to be Satisfactory, FurtherWork, or NotVerified.');
    }
    if (!nonEmptyString(body.evidref)) {
      errors.push('Verification inspections require evidref.');
    }
    if (hasValue(body.weather) || hasValue(body.access)) {
      errors.push('Verification inspections cannot include routine fields (weather, access).');
    }
  }

  if (errors.length > 0) {
    const err = new Error(errors.join(' '));
    err.statusCode = 400;
    err.details = errors;
    throw err;
  }

  return {
    con_no: body.con_no.trim(),
    inspdate: body.inspdate,
    insptype: body.insptype,
    insp_by: body.insp_by.trim(),
    findings: body.findings.trim(),
    verpct: body.verpct ?? null,
    weather: body.insptype === 'Routine' ? body.weather : null,
    access: body.insptype === 'Routine' ? body.access : null,
    act_no: body.insptype === 'Verification' ? body.act_no.trim() : null,
    verdict: body.insptype === 'Verification' ? body.verdict : null,
    evidref: body.insptype === 'Verification' ? body.evidref.trim() : null
  };
}
