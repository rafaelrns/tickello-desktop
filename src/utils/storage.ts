const safeParse = <T>(value: string | null): T | null => {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

export const storage = {
  get<T>(key: string): T | null {
    return safeParse<T>(localStorage.getItem(key));
  },
  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key: string): void {
    localStorage.removeItem(key);
  },
  clearAuth(): void {
    localStorage.removeItem("stick.auth");
  },
};
