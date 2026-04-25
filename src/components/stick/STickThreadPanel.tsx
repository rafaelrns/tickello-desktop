import { useState } from "react";
import { useStickStore } from "../../store/stickStore";

export const STickThreadPanel = () => {
  const [reply, setReply] = useState("");
  const { selectedThreadMessageId, threadByMessageId, closeThread, activeChannelId, sendMessage } = useStickStore();
  if (!selectedThreadMessageId) {
    return <div style={{ padding: 12, color: "#666" }}>Selecione uma thread.</div>;
  }

  const replies = threadByMessageId[selectedThreadMessageId] ?? [];
  return (
    <div style={{ padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h4>Thread</h4>
        <button onClick={closeThread}>Fechar</button>
      </div>
      {replies.map((reply) => (
        <div key={reply.id ?? reply.clientMessageId} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
          <strong>{reply.senderName ?? reply.senderId}</strong>
          <p>{reply.content ?? ""}</p>
        </div>
      ))}
      <div style={{ marginTop: 10 }}>
        <textarea
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          placeholder="Responder na thread..."
          style={{ width: "100%", minHeight: 70 }}
        />
        <button
          onClick={() => {
            if (!activeChannelId || !reply.trim()) return;
            void sendMessage(activeChannelId, reply, [], selectedThreadMessageId);
            setReply("");
          }}
        >
          Responder
        </button>
      </div>
    </div>
  );
};
