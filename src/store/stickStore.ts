import { create } from "zustand";
import { stickApi } from "../api/stickApi";
import { getCurrentServerBaseUrl } from "../api/http";
import { useAuthStore } from "./authStore";
import { stickSocket } from "../ws/stickSocket";
import { notifyDesktop } from "../utils/desktopNotifications";
import { StickChannel, StickDm, StickMessage, StickSearchResult, StickSocketEvent, StickSocketStatus } from "../types/stick";

type PendingItem = {
  clientMessageId: string;
  channelId: string;
  content: string;
  attachmentIds: string[];
  parentMessageId?: string;
};

type SearchFilters = {
  q?: string;
  channelId?: string;
  senderId?: string;
  from?: string;
  to?: string;
};

type StickState = {
  channels: StickChannel[];
  dms: StickDm[];
  activeChannelId: string | null;
  messagesByChannel: Record<string, StickMessage[]>;
  threadByMessageId: Record<string, StickMessage[]>;
  connectionStatus: StickSocketStatus;
  unreadByChannel: Record<string, number>;
  pendingMessages: Record<string, StickMessage>;
  pendingQueue: PendingItem[];
  selectedThreadMessageId: string | null;
  searchOpen: boolean;
  searchResults: StickSearchResult[];
  isLoadingChannels: boolean;
  loadChannels: () => Promise<void>;
  openChannel: (channelId: string) => Promise<void>;
  loadMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string, attachmentIds?: string[], parentMessageId?: string) => Promise<void>;
  retryPendingMessage: (clientMessageId: string) => Promise<void>;
  receiveMessage: (message: StickMessage) => void;
  upsertMessage: (message: StickMessage) => void;
  markRead: (channelId: string, lastReadMessageId: string) => Promise<void>;
  openThread: (messageId: string) => Promise<void>;
  closeThread: () => void;
  toggleReaction: (messageId: string, emoji: string) => Promise<void>;
  startDm: (userId: string) => Promise<string | null>;
  reconnectSocket: () => void;
  handleSocketEvent: (event: StickSocketEvent) => void;
  runSearch: (params: SearchFilters) => Promise<void>;
  setSearchOpen: (open: boolean) => void;
  resetForServerChange: () => void;
};

const toDm = (channel: StickChannel): StickDm => ({
  id: channel.id,
  userId: channel.displayName ?? channel.name,
  userName: channel.displayName ?? channel.name,
  unreadCount: channel.unreadCount ?? 0,
});

const toMessage = (message: StickMessage): StickMessage => ({
  ...message,
  senderId: message.senderId,
  content: message.content ?? null,
  attachments: (message.attachments ?? []).map((attachment) => ({
    ...attachment,
    downloadUrl: attachment.downloadUrl ?? stickApi.attachments.downloadUrl(attachment.id),
  })),
  reactions: message.reactions ?? {},
  myReactions: message.myReactions ?? [],
  replyCount: message.replyCount ?? 0,
  status: message.status ?? "sent",
});

const upsertInList = (list: StickMessage[], incoming: StickMessage): StickMessage[] => {
  const normalized = toMessage(incoming);
  const id = normalized.id;
  const clientMessageId = normalized.clientMessageId;

  const byIdIndex = id ? list.findIndex((item) => item.id === id) : -1;
  if (byIdIndex >= 0) {
    const cloned = [...list];
    cloned[byIdIndex] = { ...cloned[byIdIndex], ...normalized, status: "sent" };
    return cloned;
  }

  const byClientIndex = clientMessageId ? list.findIndex((item) => item.clientMessageId === clientMessageId) : -1;
  if (byClientIndex >= 0) {
    const cloned = [...list];
    cloned[byClientIndex] = { ...cloned[byClientIndex], ...normalized, status: "sent" };
    return cloned;
  }

  return [...list, normalized];
};

const bumpParentReplyCount = (messages: StickMessage[], parentMessageId: string, replyCreatedAt?: string): StickMessage[] =>
  messages.map((message) => {
    if (message.id !== parentMessageId) return message;
    return {
      ...message,
      replyCount: (message.replyCount ?? 0) + 1,
      lastReplyAt: replyCreatedAt ?? message.lastReplyAt ?? null,
    };
  });

export const useStickStore = create<StickState>((set, get) => ({
  channels: [],
  dms: [],
  activeChannelId: null,
  messagesByChannel: {},
  threadByMessageId: {},
  connectionStatus: "disconnected",
  unreadByChannel: {},
  pendingMessages: {},
  pendingQueue: [],
  selectedThreadMessageId: null,
  searchOpen: false,
  searchResults: [],
  isLoadingChannels: false,

  async loadChannels() {
    set({ isLoadingChannels: true });
    const channels = await stickApi.channels.list();
    const dms = channels.filter((channel) => channel.type === "DIRECT").map(toDm);
    set({
      channels: channels.filter((channel) => channel.type !== "DIRECT"),
      dms,
      unreadByChannel: Object.fromEntries(channels.map((channel) => [channel.id, channel.unreadCount ?? 0])),
      isLoadingChannels: false,
    });
  },

  async openChannel(channelId) {
    set({ activeChannelId: channelId });
    await get().loadMessages(channelId);
    const auth = useAuthStore.getState();
    if (auth.user) {
      stickSocket.subscribe(`/topic/tenants/${auth.user.tenantId}/channels/${channelId}`);
    }

    const messages = get().messagesByChannel[channelId] ?? [];
    const latest = [...messages]
      .filter((message) => !!message.id)
      .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())[0];
    if (!latest?.id) return;

    try {
      await get().markRead(channelId, latest.id);
    } catch (error) {
      console.warn("Falha ao marcar canal como lido; tentando novamente.", error);
      setTimeout(() => {
        void get().markRead(channelId, latest.id!);
      }, 2000);
    }
  },

  async loadMessages(channelId) {
    const messages = await stickApi.messages.list(channelId);
    set((state) => ({
      messagesByChannel: {
        ...state.messagesByChannel,
        [channelId]: messages.map(toMessage),
      },
    }));
  },

  async sendMessage(channelId, content, attachmentIds = [], parentMessageId) {
    const clientMessageId = crypto.randomUUID();
    const auth = useAuthStore.getState();
    const optimistic: StickMessage = {
      clientMessageId,
      channelId,
      content,
      parentMessageId,
      senderId: auth.user?.id ?? "me",
      senderName: auth.user?.fullName ?? auth.user?.name ?? "Eu",
      status: "sending",
      createdAt: undefined,
      attachments: [],
    };

    set((state) => ({
      pendingMessages: { ...state.pendingMessages, [clientMessageId]: optimistic },
      pendingQueue: [...state.pendingQueue, { clientMessageId, channelId, content, attachmentIds, parentMessageId }],
      messagesByChannel: {
        ...state.messagesByChannel,
        [channelId]: upsertInList(state.messagesByChannel[channelId] ?? [], optimistic),
      },
    }));

    try {
      const message = await stickApi.messages.send(channelId, {
        clientMessageId,
        content,
        attachmentIds,
        parentMessageId,
      });
      get().upsertMessage({ ...message, clientMessageId, channelId });
      set((state) => {
        const nextPending = { ...state.pendingMessages };
        delete nextPending[clientMessageId];
        return {
          pendingMessages: nextPending,
          pendingQueue: state.pendingQueue.filter((item) => item.clientMessageId !== clientMessageId),
        };
      });
    } catch {
      set((state) => ({
        messagesByChannel: {
          ...state.messagesByChannel,
          [channelId]: (state.messagesByChannel[channelId] ?? []).map((message) =>
            message.clientMessageId === clientMessageId ? { ...message, status: "error" } : message,
          ),
        },
      }));
    }
  },

  async retryPendingMessage(clientMessageId) {
    const item = get().pendingQueue.find((queueItem) => queueItem.clientMessageId === clientMessageId);
    if (!item) return;

    set((state) => ({
      messagesByChannel: {
        ...state.messagesByChannel,
        [item.channelId]: (state.messagesByChannel[item.channelId] ?? []).map((message) =>
          message.clientMessageId === clientMessageId ? { ...message, status: "sending" } : message,
        ),
      },
    }));

    try {
      const message = await stickApi.messages.send(item.channelId, {
        clientMessageId: item.clientMessageId,
        content: item.content,
        attachmentIds: item.attachmentIds,
        parentMessageId: item.parentMessageId,
      });
      get().upsertMessage({ ...message, channelId: item.channelId });
      set((state) => {
        const nextPending = { ...state.pendingMessages };
        delete nextPending[item.clientMessageId];
        return {
          pendingMessages: nextPending,
          pendingQueue: state.pendingQueue.filter((queueItem) => queueItem.clientMessageId !== item.clientMessageId),
        };
      });
    } catch {
      // Mantem em fila para nova tentativa manual.
    }
  },

  receiveMessage(message) {
    const normalized = toMessage(message);
    get().upsertMessage(normalized);

    if (normalized.parentMessageId) {
      set((state) => ({
        messagesByChannel: {
          ...state.messagesByChannel,
          [normalized.channelId]: bumpParentReplyCount(
            state.messagesByChannel[normalized.channelId] ?? [],
            normalized.parentMessageId!,
            normalized.createdAt,
          ),
        },
        threadByMessageId: {
          ...state.threadByMessageId,
          [normalized.parentMessageId!]: upsertInList(state.threadByMessageId[normalized.parentMessageId!] ?? [], normalized),
        },
      }));
    }

    const activeChannelId = get().activeChannelId;
    if (normalized.channelId !== activeChannelId) {
      set((state) => ({
        unreadByChannel: {
          ...state.unreadByChannel,
          [normalized.channelId]: (state.unreadByChannel[normalized.channelId] ?? 0) + 1,
        },
      }));
    }

    const currentUser = useAuthStore.getState().user;
    const isOwnMessage = normalized.senderId === currentUser?.id;
    const isActiveVisibleChannel =
      normalized.channelId === activeChannelId &&
      typeof document !== "undefined" &&
      document.visibilityState === "visible" &&
      document.hasFocus();

    if (!isOwnMessage && !isActiveVisibleChannel) {
      void notifyDesktop({
        title: "Nova mensagem",
        body: normalized.content ?? "(sem texto)",
        target: { channelId: normalized.channelId, messageId: normalized.id },
      });
    }
  },

  upsertMessage(message) {
    set((state) => ({
      messagesByChannel: {
        ...state.messagesByChannel,
        [message.channelId]: upsertInList(state.messagesByChannel[message.channelId] ?? [], message),
      },
    }));
  },

  async markRead(channelId, lastReadMessageId) {
    await stickApi.messages.markRead(channelId, { lastReadMessageId });
    set((state) => ({
      unreadByChannel: { ...state.unreadByChannel, [channelId]: 0 },
    }));
  },

  async openThread(messageId) {
    const channelId = get().activeChannelId;
    if (!channelId) return;
    const replies = await stickApi.threads.list(channelId, messageId);
    set((state) => ({
      selectedThreadMessageId: messageId,
      threadByMessageId: { ...state.threadByMessageId, [messageId]: replies.map(toMessage) },
    }));
  },

  closeThread() {
    set({ selectedThreadMessageId: null });
  },

  async toggleReaction(messageId, emoji) {
    await stickApi.reactions.toggle(messageId, emoji);
  },

  async startDm(userId) {
    const dm = await stickApi.dms.start(userId);
    await get().loadChannels();
    return dm.id ?? null;
  },

  reconnectSocket() {
    const auth = useAuthStore.getState();
    if (!auth.accessToken || !auth.user) return;

    stickSocket.configure({
      onStatus: (status) => set({ connectionStatus: status }),
      onEvent: (event) => get().handleSocketEvent(event),
    });

    stickSocket.connect(auth.accessToken, getCurrentServerBaseUrl());
    stickSocket.subscribe(`/topic/tenants/${auth.user.tenantId}/events`);
    stickSocket.subscribe(`/topic/tenants/${auth.user.tenantId}/users/${auth.user.id}/events`);
    if (get().activeChannelId) {
      stickSocket.subscribe(`/topic/tenants/${auth.user.tenantId}/channels/${get().activeChannelId}`);
    }
  },

  handleSocketEvent(event) {
    const payload = event.data as Record<string, unknown>;

    switch (event.type) {
      case "MESSAGE_NEW":
      case "MESSAGE_EDITED":
        get().receiveMessage(payload as unknown as StickMessage);
        break;
      case "MESSAGE_DELETED": {
        const messageId = String(payload.messageId ?? "");
        set((state) => ({
          messagesByChannel: Object.fromEntries(
            Object.entries(state.messagesByChannel).map(([channelId, list]) => [
              channelId,
              list.map((message) => (message.id === messageId ? { ...message, deleted: true, content: null } : message)),
            ]),
          ),
        }));
        break;
      }
      case "REACTION": {
        const messageId = String(payload.messageId ?? "");
        const emoji = String(payload.emoji ?? "");
        const action = String(payload.action ?? "ADDED");
        const me = useAuthStore.getState().user?.id;
        const fromUser = String(payload.userId ?? "");

        set((state) => ({
          messagesByChannel: Object.fromEntries(
            Object.entries(state.messagesByChannel).map(([channelId, list]) => [
              channelId,
              list.map((message) => {
                if (message.id !== messageId) return message;
                const reactions = { ...(message.reactions ?? {}) };
                const myReactions = new Set(message.myReactions ?? []);

                if (action === "REMOVED") {
                  reactions[emoji] = Math.max(0, (reactions[emoji] ?? 1) - 1);
                  if (reactions[emoji] === 0) delete reactions[emoji];
                  if (fromUser === me) myReactions.delete(emoji);
                } else {
                  reactions[emoji] = (reactions[emoji] ?? 0) + 1;
                  if (fromUser === me) myReactions.add(emoji);
                }

                return { ...message, reactions, myReactions: [...myReactions] };
              }),
            ]),
          ),
        }));
        break;
      }
      case "UNREAD_INCREMENT": {
        const channelId = String(payload.channelId ?? "");
        if (channelId) {
          set((state) => ({
            unreadByChannel: {
              ...state.unreadByChannel,
              [channelId]: (state.unreadByChannel[channelId] ?? 0) + 1,
            },
          }));
        }
        break;
      }
      case "CHANNEL_CREATED":
      case "CHANNEL_INVITE":
        void get().loadChannels();
        break;
      case "THREAD_REPLY": {
        const reply = payload as unknown as StickMessage;
        if (reply.parentMessageId) {
          get().receiveMessage(reply);
        }
        break;
      }
      case "TYPING":
      default:
        break;
    }
  },

  async runSearch(params) {
    const q = params.q?.trim();
    if (!q && !params.channelId && !params.senderId && !params.from && !params.to) {
      set({ searchResults: [] });
      return;
    }
    const results = await stickApi.search.query({
      q,
      channelId: params.channelId,
      senderId: params.senderId,
      from: params.from,
      to: params.to,
    });
    set({ searchResults: results });
  },

  setSearchOpen(open) {
    set({ searchOpen: open });
  },

  resetForServerChange() {
    stickSocket.disconnect();
    set({
      channels: [],
      dms: [],
      activeChannelId: null,
      messagesByChannel: {},
      threadByMessageId: {},
      connectionStatus: "disconnected",
      unreadByChannel: {},
      pendingMessages: {},
      pendingQueue: [],
      selectedThreadMessageId: null,
      searchOpen: false,
      searchResults: [],
      isLoadingChannels: false,
    });
  },
}));
