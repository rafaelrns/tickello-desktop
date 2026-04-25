import { stickHttp } from "./http";
import { StickChannel, StickDm, StickMessage, StickPagedResponse, StickSearchResult } from "../types/stick";

const normalizeChannel = (channel: StickChannel): StickChannel => ({
  ...channel,
  unreadCount: channel.unreadCount ?? 0,
});

const normalizeMessage = (message: StickMessage): StickMessage => ({
  ...message,
  attachments: (message.attachments ?? []).map((attachment) => ({
    ...attachment,
    downloadUrl: attachment.downloadUrl ?? `${stickHttp.defaults.baseURL}/attachments/${attachment.id}/download`,
  })),
});

export const stickApi = {
  channels: {
    async list(): Promise<StickChannel[]> {
      const { data } = await stickHttp.get<StickChannel[]>("/channels");
      return data.map(normalizeChannel);
    },
    async get(channelId: string): Promise<StickChannel> {
      const { data } = await stickHttp.get<StickChannel>(`/channels/${channelId}`);
      return data;
    },
    async join(channelId: string): Promise<void> {
      await stickHttp.post(`/channels/${channelId}/join`);
    },
    async leave(channelId: string): Promise<void> {
      await stickHttp.post(`/channels/${channelId}/leave`);
    },
  },
  dms: {
    async start(userId: string): Promise<StickDm> {
      const { data } = await stickHttp.post<StickChannel>("/channels/dm", { targetUserId: userId });
      return {
        id: data.id,
        userId,
        userName: data.displayName ?? data.name,
        unreadCount: data.unreadCount ?? 0,
      };
    },
    async list(): Promise<StickDm[]> {
      const channels = await stickApi.channels.list();
      return channels
        .filter((channel) => channel.type === "DIRECT")
        .map((channel) => ({
          id: channel.id,
          userId: channel.displayName ?? channel.name,
          userName: channel.displayName ?? channel.name,
          unreadCount: channel.unreadCount ?? 0,
        }));
    },
  },
  messages: {
    async list(channelId: string, params?: { page?: number; size?: number; before?: string }): Promise<StickMessage[]> {
      const { data } = await stickHttp.get<StickPagedResponse<StickMessage>>(`/channels/${channelId}/messages`, {
        params: {
          page: params?.page ?? 0,
          size: params?.size ?? 50,
          before: params?.before,
        },
      });
      return data.content.map(normalizeMessage);
    },
    async send(
      channelId: string,
      payload: { clientMessageId: string; content: string; attachmentIds: string[]; parentMessageId?: string },
    ): Promise<StickMessage> {
      const { data } = await stickHttp.post<StickMessage>(`/channels/${channelId}/messages`, payload);
      return normalizeMessage(data);
    },
    async update(channelId: string, messageId: string, payload: { content: string }): Promise<StickMessage> {
      const { data } = await stickHttp.patch<StickMessage>(`/channels/${channelId}/messages/${messageId}`, payload);
      return normalizeMessage(data);
    },
    async delete(channelId: string, messageId: string): Promise<void> {
      await stickHttp.delete(`/channels/${channelId}/messages/${messageId}`);
    },
    async markRead(channelId: string, payload: { lastReadMessageId: string }): Promise<void> {
      await stickHttp.patch(`/channels/${channelId}/read`, payload);
    },
  },
  threads: {
    async list(channelId: string, messageId: string): Promise<StickMessage[]> {
      const { data } = await stickHttp.get<StickPagedResponse<StickMessage>>(
        `/channels/${channelId}/messages/${messageId}/thread`,
        { params: { page: 0, size: 50 } },
      );
      return data.content.map(normalizeMessage);
    },
    async reply(channelId: string, messageId: string, payload: { content: string; clientMessageId: string }): Promise<StickMessage> {
      return stickApi.messages.send(channelId, {
        ...payload,
        attachmentIds: [],
        parentMessageId: messageId,
      });
    },
  },
  reactions: {
    async toggle(messageId: string, emoji: string): Promise<void> {
      await stickHttp.post(`/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`);
    },
  },
  attachments: {
    async upload(file: File): Promise<{ id: string; fileName: string }> {
      const form = new FormData();
      form.append("file", file);
      const { data } = await stickHttp.post<{ id: string; fileName: string }>(`/attachments/upload`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    async link(attachmentId: string, messageId: string): Promise<void> {
      await stickHttp.patch(`/attachments/${attachmentId}/link/${messageId}`);
    },
    downloadUrl(attachmentId: string): string {
      return `${stickHttp.defaults.baseURL}/attachments/${attachmentId}/download`;
    },
  },
  search: {
    async query(params: {
      q?: string;
      channelId?: string;
      senderId?: string;
      from?: string;
      to?: string;
    }): Promise<StickSearchResult[]> {
      const { data } = await stickHttp.get<StickSearchResult[]>("/search", { params });
      return data;
    },
  },
};
