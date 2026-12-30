import { apiClient } from '@/lib/api-client';
import type { ProfileInput, User } from './types';

export const getMe = () => apiClient<User>('/user/me');
export const updateMe = (profile: ProfileInput) =>
  apiClient<User>('/user/me', { method: 'PUT', body: JSON.stringify(profile) });
