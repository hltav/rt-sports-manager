import type { AdminRole } from "./types";

const roleLevel: Record<AdminRole, number> = {
  USER: 1,
  TEST_USER: 1,
  SUPPORT: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export function canAccessUsers(role?: AdminRole | null): boolean {
  return role ? roleLevel[role] >= roleLevel.ADMIN : false;
}

export function canAccessMonitoring(role?: AdminRole | null): boolean {
  return role ? roleLevel[role] >= roleLevel.SUPPORT : false;
}

export function canAccessQueues(role?: AdminRole | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canChangeUserRole(role?: AdminRole | null): boolean {
  return role ? roleLevel[role] >= roleLevel.ADMIN : false;
}

export function canRunJobs(role?: AdminRole | null): boolean {
  return role === "SUPER_ADMIN";
}
