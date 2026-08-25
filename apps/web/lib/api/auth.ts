import { apiRequest } from './client';
import type {
  CurrentUser,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
} from '../auth/types';

export function login(payload: LoginPayload): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
    retryOnUnauthorized: false,
  });
}

export function register(payload: RegisterPayload): Promise<unknown> {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
    retryOnUnauthorized: false,
  });
}

export function getCurrentUser(): Promise<CurrentUser> {
  return apiRequest<CurrentUser>('/auth/me');
}

export function logout(): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>('/auth/logout', {
    method: 'POST',
    retryOnUnauthorized: false,
  });
}

export function forgotPassword(email: string): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
    retryOnUnauthorized: false,
  });
}

export function resetPassword(
  token: string,
  newPassword: string,
): Promise<unknown> {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
    retryOnUnauthorized: false,
  });
}

export function confirmEmail(token: string): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>('/auth/confirm-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
    retryOnUnauthorized: false,
  });
}

export function resendConfirmation(
  email: string,
): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>('/auth/resend-confirmation', {
    method: 'POST',
    body: JSON.stringify({ email }),
    retryOnUnauthorized: false,
  });
}
