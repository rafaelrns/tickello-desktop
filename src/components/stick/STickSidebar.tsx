import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useServerConfigStore } from "../../store/serverConfigStore";
import { useStickStore } from "../../store/stickStore";
import { STickChannelList } from "./STickChannelList";
import { STickDmList } from "./STickDmList";
import { STickConnectionStatus } from "./STickConnectionStatus";
import { STickNewDmDialog } from "./STickNewDmDialog";

type Props = {
  onSearch: () => void;
};

export const STickSidebar = ({ onSearch }: Props) => {
  const [newDmOpen, setNewDmOpen] = useState(false);
  const auth = useAuthStore();
  const serverConfig = useServerConfigStore();
  const stick = useStickStore();

  return (
    <div style={{ padding: 12 }}>
      <h3>STick</h3>
      <STickConnectionStatus status={stick.connectionStatus} />
      <div style={{ marginTop: 8 }}>
        <button onClick={onSearch}>Buscar</button>
        <button onClick={() => setNewDmOpen(true)} style={{ marginLeft: 8 }}>
          Nova DM
        </button>
      </div>
      <STickChannelList
        channels={stick.channels}
        activeChannelId={stick.activeChannelId}
        unreadByChannel={stick.unreadByChannel}
        onSelect={(channelId) => {
          void stick.openChannel(channelId);
        }}
      />
      <STickDmList
        dms={stick.dms}
        onSelect={(channelId) => {
          void stick.openChannel(channelId);
        }}
      />
      <hr />
      <div>
        <div>Servidor: {serverConfig.baseUrl ?? "padrao (.env)"}</div>
        <button
          onClick={() => {
            const nextUrl = window.prompt("Informe o novo servidor Tickello:", serverConfig.baseUrl ?? "");
            if (!nextUrl) return;
            try {
              serverConfig.setBaseUrl(nextUrl);
            } catch {
              window.alert("URL de servidor invalida.");
            }
          }}
        >
          Alterar servidor
        </button>
        <div>{auth.user?.fullName ?? auth.user?.name ?? auth.user?.email}</div>
        <button onClick={auth.logout}>Sair</button>
      </div>
      <STickNewDmDialog
        open={newDmOpen}
        onClose={() => setNewDmOpen(false)}
        onCreate={async (targetUserId) => {
          const dmId = await stick.startDm(targetUserId);
          if (dmId) {
            await stick.openChannel(dmId);
          }
        }}
      />
    </div>
  );
};
