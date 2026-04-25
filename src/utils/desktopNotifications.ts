type DesktopNotificationPayload = {
  title: string;
  body: string;
  target?: {
    channelId?: string;
    messageId?: string;
  };
};

const tauriEnabled = import.meta.env.VITE_ENABLE_TAURI_NOTIFICATIONS === "true";
const isTauriRuntime = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
let onNotificationClick: ((target?: { channelId?: string; messageId?: string }) => void) | null = null;
let pendingTargetFromTauri: { channelId?: string; messageId?: string } | undefined;

export const setNotificationClickHandler = (handler: (target?: { channelId?: string; messageId?: string }) => void): void => {
  onNotificationClick = handler;
};

export const consumePendingNotificationTarget = (): { channelId?: string; messageId?: string } | undefined => {
  const target = pendingTargetFromTauri;
  pendingTargetFromTauri = undefined;
  return target;
};

export const notifyDesktop = async ({ title, body, target }: DesktopNotificationPayload): Promise<void> => {
  if (tauriEnabled && isTauriRuntime) {
    const api = await import("@tauri-apps/plugin-notification");
    let permissionGranted = await api.isPermissionGranted();
    if (!permissionGranted) {
      const permission = await api.requestPermission();
      permissionGranted = permission === "granted";
    }
    if (permissionGranted) {
      pendingTargetFromTauri = target;
      await api.sendNotification({ title, body });
      return;
    }
  }

  if (typeof window !== "undefined" && "Notification" in window) {
    if (Notification.permission === "granted") {
      const notification = new Notification(title, { body });
      notification.onclick = () => {
        window.focus();
        onNotificationClick?.(target);
      };
      return;
    }
    if (!tauriEnabled && Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        const notification = new Notification(title, { body });
        notification.onclick = () => {
          window.focus();
          onNotificationClick?.(target);
        };
      }
    }
  }
};
