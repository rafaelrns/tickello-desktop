import { useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (targetUserId: string) => Promise<void>;
};

export const STickNewDmDialog = ({ open, onClose, onCreate }: Props) => {
  const [targetUserId, setTargetUserId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center" }}>
      <div style={{ width: 420, maxWidth: "90vw", background: "#fff", borderRadius: 8, padding: 16 }}>
        <h3>Nova DM</h3>
        <input
          value={targetUserId}
          onChange={(event) => setTargetUserId(event.target.value)}
          placeholder="Informe userId ou email"
          style={{ width: "100%", marginBottom: 12 }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={async () => {
              if (!targetUserId.trim()) return;
              setIsCreating(true);
              setError(null);
              try {
                await onCreate(targetUserId.trim());
                setTargetUserId("");
                onClose();
              } catch {
                setError("Nao foi possivel criar DM. Verifique o identificador informado.");
              } finally {
                setIsCreating(false);
              }
            }}
            disabled={isCreating}
          >
            {isCreating ? "Criando..." : "Criar DM"}
          </button>
          <button onClick={onClose}>Cancelar</button>
        </div>
        {error ? <small style={{ color: "#c00" }}>{error}</small> : null}
      </div>
    </div>
  );
};
