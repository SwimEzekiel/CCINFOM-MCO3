export async function request(url, options = {}) {
  const headers = { Accept: 'application/json' };

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, { ...options, headers });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status} ${response.statusText})`);

    error.fieldErrors = payload.errors || {};
    throw error;
  }

  return payload;
}

export async function createProject(projectName) {
  return request('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ projectName })
  });
}
