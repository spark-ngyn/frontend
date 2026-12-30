// Browser-side fetch wrapper for this app's own route handlers (src/app/api/*).
// Requests are same-origin, so the session cookies go along automatically.
const BASE_URL = '/api';

export async function apiClient<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers }
  });

  if (res.status === 401) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.assign(`/login?berakhir=1&next=${next}`);
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message ?? `Permintaan gagal (${res.status}).`);
  return body as T;
}
