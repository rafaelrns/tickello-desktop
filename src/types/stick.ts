export type StickAttachment = {
  id: string;
  messageId: string | null;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  downloadUrl?: string | null;
  createdAt?: string;
};

export type StickReaction = {
  emoji: string;
  count: number;
  reactedByMe: boolean;
};

export type StickMessageStatus = "sending" | "sent" | "error";

export type StickMessage = {
  id?: string;
  sequenceNumber?: number;
  clientMessageId?: string;
  channelId: string;
  senderId: string;
  senderName?: string;
  content: string | null;
  parentMessageId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  edited?: boolean;
  deleted?: boolean;
  attachments?: StickAttachment[];
  reactions?: Record<string, number>;
  myReactions?: string[];
  replyCount?: number;
  lastReplyAt?: string | null;
  status?: StickMessageStatus;
};

export type StickChannel = {
  id: string;
  name: string;
  displayName?: string;
  description?: string;
  type?: "PUBLIC" | "DIRECT";
  visibility?: "PUBLIC" | "PRIVATE";
  archived?: boolean;
  createdBy?: string;
  linkedProjectId?: string | null;
  linkedBoardId?: string | null;
  createdAt?: string;
  unreadCount: number;
  mentionCount?: number;
};

export type StickDm = {
  id: string;
  userId: string;
  userName: string;
  unreadCount?: number;
};

export type StickSearchResult = {
  id: string;
  channelId: string;
  senderId: string;
  content: string;
  createdAt: string;
};

export type StickSocketStatus = "connecting" | "connected" | "disconnected" | "error";

export type StickPagedResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
};

export type StickSocketEvent<T = unknown> = {
  type: string;
  data: T;
};
