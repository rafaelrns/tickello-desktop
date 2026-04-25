const QUICK_REACTIONS = [
  "👍",
  "👎",
  "❤️",
  "😂",
  "😮",
  "😢",
  "😡",
  "🙌",
  "👏",
  "🙏",
  "✅",
  "❌",
  "⚠️",
  "🚨",
  "📌",
  "📎",
  "🧾",
  "📊",
  "📈",
  "📉",
  "👀",
  "💬",
  "🗣️",
  "🤔",
  "💡",
  "❓",
  "❗",
  "🚀",
  "🛠️",
  "🔥",
  "🧪",
  "🐞",
  "🧠",
  "⚙️",
  "🟢",
  "🟡",
  "🔴",
  "⏳",
  "⏱️",
];

export const STickEmojiPicker = ({ onSelect }: { onSelect: (emoji: string) => void }) => {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 8, border: "1px solid #ddd", borderRadius: 8 }}>
      {QUICK_REACTIONS.map((emoji) => (
        <button key={emoji} onClick={() => onSelect(emoji)} style={{ border: "none", background: "transparent", cursor: "pointer" }}>
          {emoji}
        </button>
      ))}
    </div>
  );
};
