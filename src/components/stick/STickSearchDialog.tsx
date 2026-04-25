import { useState } from "react";
import { useStickStore } from "../../store/stickStore";

export const STickSearchDialog = () => {
  const [text, setText] = useState("");
  const [channelId, setChannelId] = useState("");
  const [senderId, setSenderId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const { searchOpen, setSearchOpen, searchResults, runSearch, openChannel } = useStickStore();

  if (!searchOpen) return null;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center" }}>
      <div style={{ width: 720, maxWidth: "90vw", background: "#fff", borderRadius: 8, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h3>Buscar mensagens</h3>
          <button onClick={() => setSearchOpen(false)}>Fechar</button>
        </div>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Buscar..."
          style={{ width: "100%", marginBottom: 12 }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
          <input value={channelId} onChange={(event) => setChannelId(event.target.value)} placeholder="Filtro canalId" />
          <input value={senderId} onChange={(event) => setSenderId(event.target.value)} placeholder="Filtro senderId" />
          <input value={from} onChange={(event) => setFrom(event.target.value)} placeholder="From ISO (2026-01-01T00:00:00Z)" />
          <input value={to} onChange={(event) => setTo(event.target.value)} placeholder="To ISO (2026-01-31T23:59:59Z)" />
        </div>
        <button
          onClick={() =>
            void runSearch({
              q: text,
              channelId: channelId || undefined,
              senderId: senderId || undefined,
              from: from || undefined,
              to: to || undefined,
            })
          }
        >
          Buscar
        </button>
        <div style={{ marginTop: 12 }}>
          {searchResults.map((result) => (
            <button
              key={result.id}
              style={{ display: "block", width: "100%", textAlign: "left", padding: 8 }}
              onClick={() => {
                void openChannel(result.channelId);
                setSearchOpen(false);
              }}
            >
              <strong>{result.senderId}</strong> - {result.content}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
