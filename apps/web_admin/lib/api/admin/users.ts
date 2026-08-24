import { apiRequest } from "../client";
import type { AdminRole } from "../../auth/types";

export type AdminManagedUser = {
  id: number;
  firstname?: string;
  lastname?: string;
  nickname?: string;
  email: string;
  role?: AdminRole;
  isActive?: boolean;
  clientData?: {
    phone?: string | null;
    cpf?: string | null;
    image?: string | null;
  } | null;
};

export type UpdateAdminUserPayload = {
  firstname?: string;
  lastname?: string;
  nickname?: string;
};

export function listAdminUsers(): Promise<AdminManagedUser[]> {
  return apiRequest<AdminManagedUser[]>("/admin/users");
}

export function findAdminUserByEmail(email: string): Promise<AdminManagedUser> {
  const params = new URLSearchParams({ email });
  return apiRequest<AdminManagedUser>(`/admin/users/email?${params.toString()}`);
}

export function updateAdminUser(
  id: number,
  payload: UpdateAdminUserPayload,
): Promise<AdminManagedUser> {
  return apiRequest<AdminManagedUser>(`/admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function suspendAdminUser(id: number): Promise<AdminManagedUser> {
  return apiRequest<AdminManagedUser>(`/admin/users/${id}/suspend`, {
    method: "PATCH",
  });
}

export function changeAdminUserRole(
  id: number,
  role: AdminRole,
): Promise<AdminManagedUser> {
  return apiRequest<AdminManagedUser>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export function deleteAdminUser(id: number): Promise<unknown> {
  return apiRequest<unknown>(`/admin/users/${id}`, {
    method: "DELETE",
  });
}
