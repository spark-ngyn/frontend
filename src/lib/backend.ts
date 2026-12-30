import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { ACCESS_COOKIE, BACKEND_URL, EXPIRED_PARAM } from '@/features/auth/session';

export class BackendError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

/** Calls the Go backend as the signed-in user and returns the envelope's `data`. */
export async function backendFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new BackendError(res.status, body?.message ?? res.statusText);
  return (body?.data ?? null) as T;
}

/** For pages and layouts: back to the login page when the backend no longer accepts the session. */
export async function orLogin<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof BackendError && error.status === 401)
      redirect(`/login?${EXPIRED_PARAM}=1`);
    throw error;
  }
}

/** Route handler answer: the data as JSON, or the backend's own status and message. */
export async function respond(load: () => Promise<unknown>) {
  try {
    return NextResponse.json(await load());
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    // req.json() on a damaged body
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: 'Isi permintaan tidak valid.' }, { status: 400 });
    }
    console.error('Backend request failed', error);
    return NextResponse.json({ message: 'Server data tidak bisa dihubungi.' }, { status: 502 });
  }
}
