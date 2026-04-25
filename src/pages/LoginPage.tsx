import { FormEvent, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useServerConfigStore } from "../store/serverConfigStore";

export const LoginPage = () => {
  const { login, isLoading, error } = useAuthStore();
  const { baseUrl, setBaseUrl, clear } = useServerConfigStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [serverUrlInput, setServerUrlInput] = useState(baseUrl ?? "");
  const [serverError, setServerError] = useState<string | null>(null);

  const onSaveServer = () => {
    try {
      setBaseUrl(serverUrlInput);
      setServerError(null);
    } catch {
      setServerError("URL inválida. Use formato https://seu-servidor.com");
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await login(email, password);
  };

  return (
    <div style={{ height: "100vh", display: "grid", placeItems: "center" }}>
      <form onSubmit={onSubmit} style={{ width: 360, display: "grid", gap: 10 }}>
        <h2>Entrar no STick</h2>
        <label style={{ display: "grid", gap: 4 }}>
          <span>Servidor Tickello</span>
          <input
            type="url"
            required
            value={serverUrlInput}
            onChange={(event) => setServerUrlInput(event.target.value)}
            placeholder="https://app.seudominio.com"
          />
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={onSaveServer}>
            Salvar servidor
          </button>
          <button
            type="button"
            onClick={() => {
              clear();
              setServerUrlInput("");
              setServerError(null);
            }}
          >
            Limpar
          </button>
        </div>
        {baseUrl ? <small>Servidor ativo: {baseUrl}</small> : null}
        {serverError ? <small style={{ color: "#c00" }}>{serverError}</small> : null}
        <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
        <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Senha" />
        <button type="submit" disabled={isLoading || !baseUrl}>
          {isLoading ? "Entrando..." : "Entrar"}
        </button>
        {error ? <small style={{ color: "#c00" }}>{error}</small> : null}
      </form>
    </div>
  );
};
