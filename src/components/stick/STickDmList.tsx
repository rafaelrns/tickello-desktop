import { StickDm } from "../../types/stick";

export const STickDmList = ({ dms, onSelect }: { dms: StickDm[]; onSelect: (channelId: string) => void }) => {
  return (
    <div>
      <h4>DMs</h4>
      {dms.map((dm) => (
        <button
          key={dm.id}
          onClick={() => onSelect(dm.id)}
          style={{ padding: "8px", border: "none", background: "transparent", width: "100%", textAlign: "left", cursor: "pointer" }}
        >
          {dm.userName} {dm.unreadCount ? `(${dm.unreadCount})` : ""}
        </button>
      ))}
    </div>
  );
};
