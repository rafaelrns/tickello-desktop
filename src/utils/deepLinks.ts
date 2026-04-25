export type DeepLinkTarget =
  | { type: "channel"; channelId: string }
  | { type: "dm"; conversationId: string }
  | { type: "message"; messageId: string };

export const parseDeepLink = (url: string): DeepLinkTarget | null => {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "stick:") return null;
    const [kind, id] = parsed.pathname.replace(/^\/+/, "").split("/");
    if (!id) return null;

    if (kind === "channel") return { type: "channel", channelId: id };
    if (kind === "dm") return { type: "dm", conversationId: id };
    if (kind === "message") return { type: "message", messageId: id };
    return null;
  } catch {
    return null;
  }
};
