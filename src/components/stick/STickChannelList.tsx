import { StickChannel } from "../../types/stick";

type Props = {
  channels: StickChannel[];
  activeChannelId: string | null;
  unreadByChannel: Record<string, number>;
  onSelect: (channelId: string) => void;
};

export const STickChannelList = ({ channels, activeChannelId, unreadByChannel, onSelect }: Props) => {
  return (
    <div>
      <h4>Canais</h4>
      {channels.map((channel) => (
        <button
          key={channel.id}
          onClick={() => onSelect(channel.id)}
          style={{
            width: "100%",
            textAlign: "left",
            background: activeChannelId === channel.id ? "#eef" : "transparent",
            border: "none",
            padding: "8px",
            cursor: "pointer",
          }}
        >
          # {channel.name} {unreadByChannel[channel.id] ? `(${unreadByChannel[channel.id]})` : ""}
        </button>
      ))}
    </div>
  );
};
