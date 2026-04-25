const required = (value: string | undefined, key: string): string => {
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

const trimSlash = (url: string): string => url.replace(/\/+$/, "");

export const normalizeServerBaseUrl = (url: string): string => {
  const parsed = new URL(url.trim());
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("URL do servidor deve usar http ou https.");
  }
  return trimSlash(parsed.toString());
};

export const env = {
  tickelloApiBaseUrl: required(import.meta.env.VITE_TICKELLO_API_BASE_URL, "VITE_TICKELLO_API_BASE_URL"),
  stickApiBaseUrl: required(import.meta.env.VITE_STICK_API_BASE_URL, "VITE_STICK_API_BASE_URL"),
  stickWsUrl: required(import.meta.env.VITE_STICK_WS_URL, "VITE_STICK_WS_URL"),
};

export const resolveServerUrls = (serverBaseUrl: string | null) => {
  if (!serverBaseUrl) {
    return {
      tickelloApiBaseUrl: trimSlash(env.tickelloApiBaseUrl),
      stickApiBaseUrl: trimSlash(env.stickApiBaseUrl),
      stickWsUrl: env.stickWsUrl,
    };
  }

  const normalized = normalizeServerBaseUrl(serverBaseUrl);
  const wsProtocol = normalized.startsWith("https://") ? "wss://" : "ws://";
  const host = normalized.replace(/^https?:\/\//, "");

  return {
    tickelloApiBaseUrl: normalized,
    stickApiBaseUrl: `${normalized}/api/stick`,
    stickWsUrl: `${wsProtocol}${host}/ws/stick`,
  };
};
