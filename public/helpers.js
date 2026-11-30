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

export function money(value) {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  return Number(value).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' });
}
