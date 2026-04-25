import { useEffect } from "react";
import { LoginPage } from "./pages/LoginPage";
import { STickPage } from "./pages/STickPage";
import { useAuthStore } from "./store/authStore";
import { useServerConfigStore } from "./store/serverConfigStore";

export default function App() {
  // Garante bootstrap da configuração dinâmica de servidor no startup.
  useServerConfigStore();
  const { restore, isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    restore();
  }, [restore]);

  if (isAuthenticated && !user?.tenantId) {
    return <div style={{ padding: 24 }}>Tenant não identificado. Faça login novamente.</div>;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <STickPage />;
}