import 'server-only';
import { backendFetch } from '@/lib/backend';
import type { ProfileInput, User } from './types';

export const getMe = () => backendFetch<User>('/api/user/me');
export const updateMe = (profile: ProfileInput) =>
  backendFetch<User>('/api/user/me', { method: 'PUT', body: JSON.stringify(profile) });
