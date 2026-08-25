import { apiRequest } from './client';
import type { CurrentUser } from '../auth/types';

export type UpdateUserPayload = {
  firstname?: string;
  lastname?: string;
  nickname?: string;
  password?: string;
};

export function getUser(id: number): Promise<CurrentUser> {
  return apiRequest<CurrentUser>(`/users/${id}`);
}

export function updateUser(
  id: number,
  payload: UpdateUserPayload,
): Promise<CurrentUser> {
  return apiRequest<CurrentUser>(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
