import { apiRequest } from './client';

export function getAvatar(): Promise<{ url: string }> {
  return apiRequest<{ url: string }>('/users-avatar');
}

export function uploadAvatar(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);

  return apiRequest<{ url: string }>('/users-avatar', {
    method: 'POST',
    body: formData,
  });
}

export function deleteAvatar(): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>('/users-avatar', {
    method: 'DELETE',
  });
}
