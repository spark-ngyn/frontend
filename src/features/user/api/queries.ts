import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { getMe, updateMe } from './service';

export const userQueries = {
  me: () => queryOptions({ queryKey: ['user', 'me'], queryFn: getMe })
};

export const userMutations = {
  updateMe: () => mutationOptions({ mutationFn: updateMe })
};
