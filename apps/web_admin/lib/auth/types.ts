export type AdminRole = "USER" | "TEST_USER" | "SUPPORT" | "ADMIN" | "SUPER_ADMIN";

export type AdminUser = {
  id: number;
  email: string;
  role: AdminRole;
  firstname?: string;
  lastname?: string;
  nickname?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken?: string;
  user: AdminUser;
};

export const ADMIN_ACCESS_ROLES: AdminRole[] = ["SUPPORT", "ADMIN", "SUPER_ADMIN"];

export function hasAdminAccess(role?: AdminRole | null): boolean {
  return role ? ADMIN_ACCESS_ROLES.includes(role) : false;
}
