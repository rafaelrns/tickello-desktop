import { create } from "zustand";
import { authApi } from "../api/authApi";
import { configureHttpAuth } from "../api/http";
import { AuthUser } from "../types/auth";
import { storage } from "../utils/storage";

type AuthSnapshot = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
};

type AuthState = AuthSnapshot & {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  restore: () => void;
};

const STORAGE_KEY = "stick.auth";

const readJwtTenant = (token: string): string | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload));
    return json.tenantId ?? json.tenant_id ?? null;
  } catch {
    return null;
  }
};

const toAuthUser = (
  base: Partial<AuthUser> & { id: string; email: string },
  accessToken: string,
): AuthUser | null => {
  const tenantId = base.tenantId ?? readJwtTenant(accessToken);
  if (!tenantId) return null;
  return {
    id: base.id,
    email: base.email,
    fullName: base.fullName,
    name: base.name,
    permissions: base.permissions ?? [],
    tenantId,
  };
};

const persist = (snapshot: AuthSnapshot): void => {
  storage.set(STORAGE_KEY, snapshot);
};

const clearPersisted = (): void => {
  storage.remove(STORAGE_KEY);
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  async login(email, password) {
    set({ isLoading: true, error: null });
    try {
      const data = await authApi.login({ email, password });
      const user = toAuthUser(data.user, data.accessToken);
      if (!user) {
        throw new Error("TenantId ausente no usuário/token.");
      }
      const snapshot: AuthSnapshot = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? null,
        user,
      };
      persist(snapshot);
      set({ ...snapshot, isAuthenticated: true, isLoading: false, error: null });
    } catch {
      set({ isLoading: false, error: "Falha no login. Verifique suas credenciais." });
    }
  },
  logout() {
    clearPersisted();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },
  restore() {
    const snapshot = storage.get<AuthSnapshot>(STORAGE_KEY);
    if (!snapshot?.accessToken || !snapshot?.user?.tenantId) {
      return;
    }
    set({
      ...snapshot,
      isAuthenticated: true,
    });
  },
}));

configureHttpAuth({
  getToken: () => useAuthStore.getState().accessToken,
  onUnauthorized: () => useAuthStore.getState().logout(),
});
