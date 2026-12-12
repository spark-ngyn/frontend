import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEMO_SESSION, HOME_PATH, SESSION_COOKIE } from '@/features/auth/session';

// Pages that need a login. The API routes serve mock data for now; guard them here too once
// they reach a real backend.
const PROTECTED = ['/dashboard'];

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const signedIn = req.cookies.get(SESSION_COOKIE)?.value === DEMO_SESSION;

  if (!signedIn && PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  }
  if (signedIn && pathname === '/login') {
    return NextResponse.redirect(new URL(HOME_PATH, req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)'
  ]
};
