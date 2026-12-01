/* DISPLAY */

export function optionValue(option) {
  return typeof option === 'object' ? option.value : option;
}

export function optionLabel(option) {
  return typeof option === 'object' ? option.label : option;
}

export function displayValue(value) {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

export function fieldVisible(field, form) {
  if (!field.showWhen) {
    return true;
  }

  return Object.entries(field.showWhen).every(([key, expectedValue]) => {
    return String(form[key] ?? '') === String(expectedValue);
  });
}

/* NORMALIZATION */

// The API may send filters as { key: {...} } or as an array; always work with an array.
export function normalizeFilters(filters) {
  if (Array.isArray(filters)) {
    return filters;
  }

  return Object.entries(filters || {}).map(([key, filter]) => ({ key, ...filter }));
}

// A lookup endpoint may return [...], { options: [...] }, { body: [...] } or { data: [...] }.
export function normalizeOptions(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  return payload?.options ?? payload?.body ?? payload?.data ?? [];
}

/* QUERY STUFF */

export function buildQueryString(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params.set(key, value);
    }
  });

  const query = params.toString();

  return query ? `?${query}` : '';
}
