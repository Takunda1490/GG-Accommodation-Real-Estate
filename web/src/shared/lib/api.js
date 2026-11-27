import { supabase } from './supabase';

// Base URL for the .NET API. Empty string = same-origin (Vite proxies /api in dev,
// reverse proxy in prod). Override with VITE_API_BASE_URL when needed.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Throw a structured error so callers can branch on status without parsing messages.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getAccessToken() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token;
}

// Thin fetch wrapper for the .NET API.
// - Injects the Supabase bearer token automatically.
// - Prefixes BASE_URL.
// - Parses JSON (204 No Content -> null).
// - Throws ApiError on non-2xx so callers can `try/catch` uniformly.
export async function apiFetch(path, { method = 'GET', body } = {}) {
  const token = await getAccessToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail = '';
    try {
      detail = await res.text();
    } catch {
      // ignore parse failures on error body
    }
    throw new ApiError(detail || `Request failed (${res.status})`, res.status);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}