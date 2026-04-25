export type AuthUser = {
  id: string;
  fullName?: string;
  name?: string;
  email: string;
  tenantId: string;
  permissions: string[];
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  user: Partial<AuthUser> & { id: string; email: string };
};
