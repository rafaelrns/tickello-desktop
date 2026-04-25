import { tickelloHttp } from "./http";
import { LoginRequest, LoginResponse } from "../types/auth";

export const authApi = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await tickelloHttp.post<LoginResponse>("/api/auth/login", payload);
    return data;
  },
  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken?: string }> {
    const { data } = await tickelloHttp.post<{ accessToken: string; refreshToken?: string }>("/api/auth/refresh", {
      refreshToken,
    });
    return data;
  },
};
