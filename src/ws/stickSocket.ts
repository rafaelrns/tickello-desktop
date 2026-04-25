import { Client, IMessage, StompSubscription } from "@stomp/stompjs";
import { resolveServerUrls } from "../utils/env";
import { StickSocketEvent, StickSocketStatus } from "../types/stick";

type EventHandler = (event: StickSocketEvent) => void;
type StatusHandler = (status: StickSocketStatus) => void;

export class StickSocket {
  private client: Client | null = null;
  private subscriptions = new Map<string, StompSubscription>();
  private desiredDestinations = new Set<string>();
  private statusHandler: StatusHandler = () => undefined;
  private eventHandler: EventHandler = () => undefined;

  configure(handlers: { onStatus: StatusHandler; onEvent: EventHandler }): void {
    this.statusHandler = handlers.onStatus;
    this.eventHandler = handlers.onEvent;
  }

  connect(accessToken: string, serverBaseUrl: string | null): void {
    if (this.client?.active) return;

    const wsUrl = new URL(resolveServerUrls(serverBaseUrl).stickWsUrl);
    wsUrl.searchParams.set("token", accessToken);

    this.client = new Client({
      brokerURL: wsUrl.toString(),
      reconnectDelay: 2000,
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      onConnect: () => {
        this.statusHandler("connected");
        this.resubscribeAll();
      },
      onStompError: () => {
        this.statusHandler("error");
      },
      onWebSocketClose: () => {
        this.statusHandler("disconnected");
      },
      onWebSocketError: () => {
        this.statusHandler("error");
      },
    });

    this.statusHandler("connecting");
    this.client.activate();
  }

  disconnect(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions.clear();
    this.desiredDestinations.clear();
    this.client?.deactivate();
    this.client = null;
    this.statusHandler("disconnected");
  }

  subscribe(destination: string): void {
    this.desiredDestinations.add(destination);
    if (this.client?.connected && !this.subscriptions.has(destination)) {
      this.subscriptions.set(destination, this.client.subscribe(destination, this.onMessage));
    }
  }

  private resubscribeAll(): void {
    if (!this.client?.connected) return;
    this.desiredDestinations.forEach((destination) => {
      if (!this.subscriptions.has(destination)) {
        this.subscriptions.set(destination, this.client!.subscribe(destination, this.onMessage));
      }
    });
  }

  private onMessage = (message: IMessage): void => {
    try {
      const parsed = JSON.parse(message.body) as { type: string; data: unknown };
      if (!parsed.type) return;
      this.eventHandler({
        type: parsed.type,
        data: parsed.data,
      });
    } catch {
      this.statusHandler("error");
    }
  };
}

export const stickSocket = new StickSocket();
