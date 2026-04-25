import { StickMessage } from "../../types/stick";
import { formatMessageTime } from "../../utils/date";
import { useStickStore } from "../../store/stickStore";
import { STickMessageStatus } from "./STickMessageStatus";
import { STickFilePreview } from "./STickFilePreview";

type Props = {
  message: StickMessage;
  onOpenThread: (messageId: string) => void;
};

export const STickMessageItem = ({ message, onOpenThread }: Props) => {
  const { toggleReaction, retryPendingMessage } = useStickStore();
  const messageId = message.id;
  const reactions = Object.entries(message.reactions ?? {});

  return (
    <div style={{ padding: "8px 12px", borderBottom: "1px solid #f2f2f2" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <strong>{message.senderName ?? message.senderId}</strong>
        <small style={{ color: "#666" }}>{formatMessageTime(message.createdAt)}</small>
        <STickMessageStatus
          status={message.status}
          onRetry={
            message.status === "error" && message.clientMessageId
              ? () => {
                  void retryPendingMessage(message.clientMessageId!);
                }
              : undefined
          }
        />
      </div>
      <div style={{ whiteSpace: "pre-wrap", marginTop: 4 }}>{message.deleted ? "_mensagem removida_" : message.content ?? ""}</div>
      {!!message.attachments?.length && (
        <div style={{ marginTop: 8 }}>
          {message.attachments.map((attachment) => (
            <STickFilePreview key={attachment.id} attachment={attachment} />
          ))}
        </div>
      )}
      {messageId ? (
        <button onClick={() => onOpenThread(messageId)} style={{ marginTop: 8 }}>
          Thread ({message.replyCount ?? 0})
        </button>
      ) : null}
      {messageId ? (
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          {reactions.map(([emoji, count]) => (
            <button key={emoji} onClick={() => void toggleReaction(messageId, emoji)}>
              {emoji} {count}
            </button>
          ))}
          <button onClick={() => void toggleReaction(messageId, "👍")}>+ 👍</button>
        </div>
      ) : null}
    </div>
  );
};
