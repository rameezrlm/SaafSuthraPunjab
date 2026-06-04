/**
 * apiClient.js
 * Thin wrapper around fetch that:
 *  - In development, uses empty base URL so Vite's proxy forwards /auth/* to backend
 *  - In production, uses VITE_RELIFE_API_BASE_URL env var
 *  - Injects the JWT Bearer token stored in localStorage
 *  - Normalises error responses into thrown Errors with a `.code` field
 */

// Empty string = relative URL, Vite proxy handles routing in dev.
// In production set VITE_RELIFE_API_BASE_URL to your API origin.
const BASE_URL = import.meta.env.VITE_RELIFE_API_BASE_URL || '';

const TOKEN_KEY = 'relife.token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || null;
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(method, path, body, opts = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opts.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include', // needed for session-based Google OAuth
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    // If 401 (Unauthorized), it means the token is invalid or the user no longer exists
    if (res.status === 401) {
      const isAuthRoute = path.includes('/auth/login') ||
                          path.includes('/auth/signup') ||
                          path.includes('/auth/ngo-signup') ||
                          path.includes('/auth/verify-otp') ||
                          path.includes('/auth/reset-password') ||
                          path.includes('/auth/forgot-password');

      if (!isAuthRoute) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('relife.user');
        // Redirect to login page to force session end
        window.location.href = '/login?session=expired';
        return;
      }
    }

    const err = new Error(data?.message || `Request failed with status ${res.status}`);
    err.status = res.status;
    err.code = res.status === 401 ? 'UNAUTHORIZED'
              : res.status === 409 ? 'CONFLICT'
              : res.status === 400 ? 'VALIDATION'
              : res.status === 404 ? 'NOT_FOUND'
              : 'SERVER_ERROR';
    err.data = data;
    throw err;
  }

  return data;
}

export const apiClient = {
  get:    (path, opts)       => request('GET',    path, undefined, opts),
  post:   (path, body, opts) => request('POST',   path, body,      opts),
  put:    (path, body, opts) => request('PUT',    path, body,      opts),
  patch:  (path, body, opts) => request('PATCH',  path, body,      opts),
  delete: (path, opts)       => request('DELETE', path, undefined, opts),
};
