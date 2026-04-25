import axios, { AxiosError } from "axios";
import { resolveServerUrls } from "../utils/env";

let currentServerBaseUrl: string | null = null;

let getAccessToken: () => string | null = () => null;
let handleUnauthorized: () => void = () => undefined;

export const configureHttpAuth = (handlers: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void => {
  getAccessToken = handlers.getToken;
  handleUnauthorized = handlers.onUnauthorized;
};

const attachInterceptors = (instance: ReturnType<typeof axios.create>) => {
  instance.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        handleUnauthorized();
      }
      return Promise.reject(error);
    },
  );
};

const getResolvedUrls = () => resolveServerUrls(currentServerBaseUrl);

export const tickelloHttp = axios.create({
  baseURL: getResolvedUrls().tickelloApiBaseUrl,
  timeout: 15000,
});

export const stickHttp = axios.create({
  baseURL: getResolvedUrls().stickApiBaseUrl,
  timeout: 20000,
});

export const configureHttpBaseUrls = (serverBaseUrl: string | null): void => {
  currentServerBaseUrl = serverBaseUrl;
  const resolved = getResolvedUrls();
  tickelloHttp.defaults.baseURL = resolved.tickelloApiBaseUrl;
  stickHttp.defaults.baseURL = resolved.stickApiBaseUrl;
};

export const getCurrentServerBaseUrl = (): string | null => currentServerBaseUrl;

attachInterceptors(tickelloHttp);
attachInterceptors(stickHttp);
