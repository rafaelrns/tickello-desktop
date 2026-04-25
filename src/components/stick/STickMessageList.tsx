import { useEffect, useMemo, useRef, useState } from "react";
import { StickMessage } from "../../types/stick";
import { STickMessageItem } from "./STickMessageItem";

type Props = {
  messages: StickMessage[];
  onOpenThread: (messageId: string) => void;
};

export const STickMessageList = ({ messages, onOpenThread }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [showNewMessagesButton, setShowNewMessagesButton] = useState(false);

  const sorted = useMemo(
    () =>
      [...messages].sort((a, b) => {
        const left = a.createdAt ? new Date(a.createdAt).getTime() : Number.MAX_SAFE_INTEGER;
        const right = b.createdAt ? new Date(b.createdAt).getTime() : Number.MAX_SAFE_INTEGER;
        return left - right;
      }),
    [messages],
  );

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const nearBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 80;
    if (nearBottom) {
      container.scrollTop = container.scrollHeight;
      setShowNewMessagesButton(false);
    } else {
      setShowNewMessagesButton(true);
    }
  }, [sorted.length]);

  return (
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
      <div ref={ref} style={{ height: "100%", overflow: "auto" }}>
        {sorted.map((message) => (
          <STickMessageItem key={message.id ?? message.clientMessageId ?? `${message.channelId}-${message.createdAt}`} message={message} onOpenThread={onOpenThread} />
        ))}
      </div>
      {showNewMessagesButton ? (
        <button
          style={{ position: "absolute", right: 16, bottom: 16 }}
          onClick={() => {
            if (ref.current) {
              ref.current.scrollTop = ref.current.scrollHeight;
            }
            setShowNewMessagesButton(false);
          }}
        >
          Novas mensagens
        </button>
      ) : null}
    </div>
  );
};
