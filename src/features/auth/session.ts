// Temporary static login until the backend has real accounts. Swap checkCredentials and the
// cookie value for the backend's token once it exists; proxy.ts only checks the cookie.

export const SESSION_COOKIE = 'spark_session';
export const SESSION_MAX_AGE = 60 * 60 * 8; // one working day

/** Value stored in the cookie. Static on purpose: this is a demo login, not real security. */
export const DEMO_SESSION = 'demo-admin';

export const HOME_PATH = '/dashboard/ringkasan';

export function checkCredentials(username: string, password: string) {
  return username.trim().toLowerCase() === 'admin' && password === 'admin';
}

/** Only same-site paths after login, never "//evil.example" or a full URL. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login')
    ? next
    : HOME_PATH;
}
