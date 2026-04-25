import { create } from "zustand";
import { configureHttpBaseUrls } from "../api/http";
import { useAuthStore } from "./authStore";
import { useStickStore } from "./stickStore";
import { normalizeServerBaseUrl } from "../utils/env";
import { storage } from "../utils/storage";

type ServerConfigState = {
  baseUrl: string | null;
  setBaseUrl: (url: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "stick.server-config";

type PersistedServerConfig = {
  baseUrl: string | null;
};

const persisted = storage.get<PersistedServerConfig>(STORAGE_KEY);
const initialBaseUrl = persisted?.baseUrl ?? null;

export const useServerConfigStore = create<ServerConfigState>((set) => ({
  baseUrl: initialBaseUrl,
  setBaseUrl(url) {
    const normalized = normalizeServerBaseUrl(url);
    const current = useServerConfigStore.getState().baseUrl;
    const isChangingServer = !!current && current !== normalized;
    const isAuthenticated = useAuthStore.getState().isAuthenticated;

    if (isChangingServer && isAuthenticated) {
      const confirmed = window.confirm("Alterar o servidor vai encerrar sua sessao atual. Deseja continuar?");
      if (!confirmed) return;
      useAuthStore.getState().logout();
      useStickStore.getState().resetForServerChange();
    }

    storage.set(STORAGE_KEY, { baseUrl: normalized });
    configureHttpBaseUrls(normalized);
    set({ baseUrl: normalized });
  },
  clear() {
    useAuthStore.getState().logout();
    useStickStore.getState().resetForServerChange();
    storage.remove(STORAGE_KEY);
    configureHttpBaseUrls(null);
    set({ baseUrl: null });
  },
}));

configureHttpBaseUrls(initialBaseUrl);
