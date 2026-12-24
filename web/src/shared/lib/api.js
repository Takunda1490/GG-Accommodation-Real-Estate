import { supabase } from './supabase';

// Base URL for the .NET API. Empty string = same-origin (Vite proxies /api in dev,
// reverse proxy in prod). Override with VITE_API_BASE_URL when needed.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Friendly fallback messages for common HTTP status codes. A server-provided
// error body ({ error | message | title }) takes precedence when present.
const STATUS_MESSAGES = {
  400: 'The request was invalid.',
  401: 'Please sign in to continue.',
  403: 'You do not have permission to do that.',
  404: 'The requested item was not found.',
  409: 'That conflicts with existing data.',
  422: 'The request could not be processed.',
  429: 'Too many requests — please try again shortly.',
  500: 'Something went wrong on the server.',
  502: 'The server is temporarily unavailable.',
  503: 'The server is temporarily unavailable.',
};

// Throw a structured error so callers can branch on status without parsing messages.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Build a query string from an object, skipping null/undefined/empty values.
// Example: qs({ page: 2, search: 'flat', role: '' }) -> '?page=2&search=flat'
export function qs(params) {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') {
      sp.set(key, String(value));
    }
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

async function getAccessToken() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token;
}

// Thin fetch wrapper for the .NET API.
// - Injects the Supabase bearer token automatically.
// - Prefixes BASE_URL.
// - Parses JSON (204 No Content -> null).
// - Supports AbortSignal: pass { signal } and aborted requests reject with the
//   original AbortError (err.name === 'AbortError') so callers can distinguish
//   cancellation from real failures.
// - Throws ApiError on non-2xx so callers can `try/catch` uniformly.
export async function apiFetch(path, { method = 'GET', body, signal } = {}) {
  const token = await getAccessToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!res.ok) {
    // Prefer the server's own error message; fall back to the status map.
    let message = STATUS_MESSAGES[res.status] ?? `Request failed (${res.status})`;
    try {
      const text = await res.text();
      if (text) {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === 'object') {
          message = parsed.error || parsed.message || parsed.title || message;
        }
      }
    } catch {
      // Non-JSON body — keep the friendly fallback.
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
