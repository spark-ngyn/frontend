// Temporary static login until the backend has real accounts. Swap checkCredentials and the
// cookie value for the backend's token once it exists; proxy.ts only checks the cookie.

export const SESSION_COOKIE = 'spark_session';
/** "Ingat saya": stay signed in for 30 days; otherwise the cookie ends with the browser. */
export const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30;

/** Value stored in the cookie. Static on purpose: this is a demo login, not real security. */
export const DEMO_SESSION = 'demo-admin';

export const HOME_PATH = '/dashboard/ringkasan';

/** Email/NIP "admin" (or admin@pln.co.id) with password "admin". */
export function checkCredentials(identifier: string, password: string) {
  const id = identifier.trim().toLowerCase();
  return (id === 'admin' || id === 'admin@pln.co.id') && password === 'admin';
}

/** Only same-site paths after login, never "//evil.example" or a full URL. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login')
    ? next
    : HOME_PATH;
}
