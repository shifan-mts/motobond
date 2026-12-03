const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor({ status = 0, code = 'INTERNAL_ERROR', message = 'Something went wrong.', details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (details) this.details = details;
  }
}

function buildUrl(path, params) {
  const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  if (!params) return url;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    query.set(key, String(value));
  }
  const suffix = query.toString();
  return suffix ? `${url}?${suffix}` : url;
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function request(method, path, { params, body } = {}) {
  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'Could not reach the server. Check your connection.' });
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const error = payload && payload.error ? payload.error : {};
    throw new ApiError({
      status: response.status,
      code: error.code || 'INTERNAL_ERROR',
      message: error.message || `Request failed (${response.status}).`,
      details: error.details,
    });
  }

  return payload;
}

export async function apiGet(path, params) {
  const payload = await request('GET', path, { params });
  return payload ? payload.data : undefined;
}

export async function apiGetWithMeta(path, params) {
  const payload = await request('GET', path, { params });
  return { data: payload ? payload.data : [], meta: payload && payload.meta ? payload.meta : undefined };
}

export async function apiPost(path, body) {
  const payload = await request('POST', path, { body });
  return payload ? payload.data : undefined;
}

export async function apiPatch(path, body) {
  const payload = await request('PATCH', path, { body });
  return payload ? payload.data : undefined;
}

export async function apiDelete(path) {
  const payload = await request('DELETE', path);
  return payload ? payload.data : undefined;
}
