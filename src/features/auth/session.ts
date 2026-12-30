// Session cookies shared by the login action, proxy.ts and lib/backend.ts. Both hold tokens the
// backend signed; only the backend checks them.

export const BACKEND_URL = (process.env.BACKEND_URL ?? 'http://localhost:8888').replace(/\/$/, '');

export const ACCESS_COOKIE = 'spark_access';
export const REFRESH_COOKIE = 'spark_refresh';

/** Access tokens live 15 minutes; the cookie goes a minute earlier so proxy.ts renews in time. */
const ACCESS_MAX_AGE = 60 * 14;
/** "Ingat saya": as long as the backend's refresh token. Otherwise it ends with the browser. */
export const REMEMBER_MAX_AGE = 60 * 60 * 24 * 7;

export const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/'
} as const;
export const ACCESS_COOKIE_OPTIONS = { ...COOKIE_OPTIONS, maxAge: ACCESS_MAX_AGE };

export const HOME_PATH = '/dashboard/ringkasan';

/** Added to /login when the backend refused the session: proxy.ts then drops the cookies. */
export const EXPIRED_PARAM = 'berakhir';

/** Only same-site paths after login, never "//evil.example" or a full URL. */
export function safeNext(next: string | null | undefined) {
  return next && /^\/(?![/\\])/.test(next) && !next.startsWith('/login') ? next : HOME_PATH;
}

/** POST to one of the backend's public /api/auth endpoints. */
export function authRequest(path: 'login' | 'refresh' | 'logout', body: object) {
  return fetch(`${BACKEND_URL}/api/auth/${path}`, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}
