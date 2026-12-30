import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  ACCESS_COOKIE,
  ACCESS_COOKIE_OPTIONS,
  EXPIRED_PARAM,
  HOME_PATH,
  REFRESH_COOKIE,
  authRequest
} from '@/features/auth/session';

const isUnder = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

/** A new access token, null when the session is over, undefined when the backend is down. */
async function renewAccess(refreshToken: string) {
  const res = await authRequest('refresh', { refresh_token: refreshToken }).catch(() => null);
  if (res?.ok) {
    const { data } = (await res.json()) as { data: { access_token: string } };
    return data.access_token;
  }
  return res && res.status < 500 ? null : undefined;
}

function signedOut(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  let res = NextResponse.next();
  if (isUnder(pathname, '/api')) {
    res = NextResponse.json({ message: 'Sesi berakhir. Masuk lagi.' }, { status: 401 });
  } else if (isUnder(pathname, '/dashboard')) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname + search);
    res = NextResponse.redirect(url);
  }
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return signedOut(req);

  if (pathname === '/login') {
    return searchParams.has(EXPIRED_PARAM)
      ? signedOut(req)
      : NextResponse.redirect(new URL(HOME_PATH, req.url));
  }
  if (req.cookies.has(ACCESS_COOKIE)) return NextResponse.next();

  const token = await renewAccess(refreshToken);
  if (token === null) return signedOut(req);
  if (token === undefined) return NextResponse.next();

  // On the request too, so this very page or route handler already uses the new token
  req.cookies.set(ACCESS_COOKIE, token);
  const res = NextResponse.next({ request: { headers: req.headers } });
  res.cookies.set(ACCESS_COOKIE, token, ACCESS_COOKIE_OPTIONS);
  return res;
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*', '/login']
};
