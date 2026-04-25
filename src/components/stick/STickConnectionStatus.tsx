import { StickSocketStatus } from "../../types/stick";

export const STickConnectionStatus = ({ status }: { status: StickSocketStatus }) => {
  const map: Record<StickSocketStatus, string> = {
    connected: "Conectado",
    connecting: "Conectando...",
    disconnected: "Desconectado",
    error: "Erro de conexão",
  };
  return <small style={{ color: "#666" }}>Status: {map[status]}</small>;
};
