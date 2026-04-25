import { StickMessageStatus } from "../../types/stick";

type Props = {
  status?: StickMessageStatus | "failed";
  onRetry?: () => void;
};

export const STickMessageStatus = ({ status, onRetry }: Props) => {
  if (!status || status === "sent") return null;
  if (status === "sending") {
    return <small style={{ color: "#666" }}>enviando</small>;
  }

  return (
    <small style={{ color: "#c00", display: "inline-flex", gap: 8, alignItems: "center" }}>
      Falhou
      {onRetry ? (
        <button onClick={onRetry} style={{ color: "#c00" }}>
          Tentar novamente
        </button>
      ) : null}
    </small>
  );
};
