import { useEffect } from "react";
import { AppShell } from "../components/layout/AppShell";
import { STickComposer } from "../components/stick/STickComposer";
import { STickMessageList } from "../components/stick/STickMessageList";
import { STickSearchDialog } from "../components/stick/STickSearchDialog";
import { STickSidebar } from "../components/stick/STickSidebar";
import { STickThreadPanel } from "../components/stick/STickThreadPanel";
import { useStickStore } from "../store/stickStore";
import { consumePendingNotificationTarget, setNotificationClickHandler } from "../utils/desktopNotifications";

export const STickPage = () => {
  const stick = useStickStore();

  useEffect(() => {
    void stick.loadChannels();
    stick.reconnectSocket();

    setNotificationClickHandler((target) => {
      if (target?.channelId) {
        void stick.openChannel(target.channelId);
      }
    });

    const handleFocus = () => {
      const pending = consumePendingNotificationTarget();
      if (pending?.channelId) {
        void stick.openChannel(pending.channelId);
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

  const activeMessages = stick.activeChannelId ? stick.messagesByChannel[stick.activeChannelId] ?? [] : [];

  return (
    <>
      <AppShell
        sidebar={<STickSidebar onSearch={() => stick.setSearchOpen(true)} />}
        content={
          stick.activeChannelId ? (
            <>
              <STickMessageList
                messages={activeMessages}
                onOpenThread={(messageId) => {
                  void stick.openThread(messageId);
                }}
              />
              <STickComposer
                disabled={!stick.activeChannelId}
                onSend={async (content, attachmentIds) => {
                  if (!stick.activeChannelId) return;
                  await stick.sendMessage(stick.activeChannelId, content, attachmentIds);
                }}
              />
            </>
          ) : (
            <div style={{ padding: 24 }}>Selecione um canal para iniciar.</div>
          )
        }
        thread={<STickThreadPanel />}
      />
      <STickSearchDialog />
    </>
  );
};
