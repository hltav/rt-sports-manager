export type UserRole = string;

export type CurrentUser = {
  id: number;
  email: string;
  role?: UserRole | null;
  firstname?: string | null;
  lastname?: string | null;
  nickname?: string | null;
  [key: string]: unknown;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  firstname: string;
  lastname: string;
  nickname: string;
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken?: string;
  user: CurrentUser;
};
