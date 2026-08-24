import { apiRequest } from "./client";
import type { AdminUser, LoginPayload, LoginResponse } from "../auth/types";

export function login(payload: LoginPayload): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: false,
  });
}

export function getCurrentUser(): Promise<AdminUser> {
  return apiRequest<AdminUser>("/auth/me");
}

export function logout(): Promise<{ message?: string }> {
  return apiRequest<{ message?: string }>("/auth/logout", {
    method: "POST",
    retryOnUnauthorized: false,
  });
}
