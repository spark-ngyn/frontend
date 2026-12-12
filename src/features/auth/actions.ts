'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  DEMO_SESSION,
  SESSION_COOKIE,
  REMEMBER_MAX_AGE,
  checkCredentials,
  safeNext
} from './session';

export type LoginResult = { error: string } | undefined;

export async function login(input: {
  identifier: string;
  password: string;
  remember: boolean;
  next?: string;
}): Promise<LoginResult> {
  if (!checkCredentials(input.identifier, input.password)) {
    return { error: 'Email atau kata sandi salah.' };
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, DEMO_SESSION, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(input.remember ? { maxAge: REMEMBER_MAX_AGE } : {})
  });
  redirect(safeNext(input.next));
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}
