'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  ACCESS_COOKIE,
  ACCESS_COOKIE_OPTIONS,
  COOKIE_OPTIONS,
  REFRESH_COOKIE,
  REMEMBER_MAX_AGE,
  authRequest,
  safeNext
} from './session';

/** `rejected`: the backend refused the credentials (not an outage), so the try counts. */
export type LoginResult = { error: string; rejected: boolean } | undefined;

export async function login(input: {
  identifier: string;
  password: string;
  remember: boolean;
  next?: string;
}): Promise<LoginResult> {
  const { identifier, password } = input;
  const res = await authRequest('login', { identifier, password }).catch(() => null);
  if (res?.status === 400 || res?.status === 401) {
    return { error: 'Email, NIP, atau kata sandi salah.', rejected: true };
  }
  if (!res?.ok) {
    return { error: 'Server tidak bisa dihubungi. Coba lagi nanti.', rejected: false };
  }

  const { data } = (await res.json()) as {
    data: { access_token: string; refresh_token: string };
  };
  const store = await cookies();
  store.set(ACCESS_COOKIE, data.access_token, ACCESS_COOKIE_OPTIONS);
  store.set(REFRESH_COOKIE, data.refresh_token, {
    ...COOKIE_OPTIONS,
    ...(input.remember ? { maxAge: REMEMBER_MAX_AGE } : {})
  });
  redirect(safeNext(input.next));
}

export async function logout() {
  const store = await cookies();
  const token = store.get(REFRESH_COOKIE)?.value;
  // Signing out here must work even when the backend is down
  if (token) await authRequest('logout', { refresh_token: token }).catch(() => null);
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
  redirect('/login');
}
