import axios, {
  type AxiosError,
  type AxiosInstance,
  type CreateAxiosDefaults,
  type InternalAxiosRequestConfig,
} from "axios";

import { env } from "~/shared/config/env";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import type { ApiSuccess } from "~/shared/types/api";

import { ApiError, normalizeApiError } from "./apiError";
import { tokenStorage, type StoredTokens } from "./tokenStorage";

export interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  /** Set once a request has been replayed, so a second 401 is final. */
  _retry?: boolean;
  /** Opts a request out of token refresh (e.g. login, where 401 means bad credentials). */
  _skipAuthRefresh?: boolean;
}

type UnauthorizedHandler = () => void;

const REFRESH_LOCK_NAME = "kora-token-refresh";

const CLIENT_DEFAULTS: CreateAxiosDefaults = {
  baseURL: env.apiBaseUrl,
  timeout: APP_CONSTANTS.ApiTimeoutMs,
  // The backend CORS allowlist only permits Content-Type, Authorization and Idempotency-Key.
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

export const apiClient: AxiosInstance = axios.create(CLIENT_DEFAULTS);

/** Has no interceptors, so a 401 from /auth/refresh cannot trigger another refresh. */
const refreshClient: AxiosInstance = axios.create(CLIENT_DEFAULTS);

let unauthorizedHandler: UnauthorizedHandler | null = null;
let refreshInFlight: Promise<string> | null = null;

/** Registers a callback for when the session has ended and cannot be refreshed. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

function createSessionExpiredError(): ApiError {
  return new ApiError({
    status: 401,
    code: "SESSION_EXPIRED",
    message: "Your session has expired. Please sign in again.",
  });
}

function toBearer(accessToken: string): string {
  return `Bearer ${accessToken}`;
}

async function rotateTokens(rejectedAuthorization: string): Promise<string> {
  const current = tokenStorage.reload();
  if (!current) throw createSessionExpiredError();

  // The rejected token was already replaced, by another tab or an earlier refresh.
  if (toBearer(current.accessToken) !== rejectedAuthorization) {
    return current.accessToken;
  }

  const response = await refreshClient.post<ApiSuccess<StoredTokens>>(
    "/auth/refresh",
    { refreshToken: current.refreshToken },
  );
  const next = response.data?.data;
  if (!next?.accessToken || !next?.refreshToken) throw createSessionExpiredError();

  tokenStorage.setTokens(next);
  return next.accessToken;
}

/** Refresh tokens are single-use, so only one tab may rotate them at a time. */
async function rotateTokensExclusively(
  rejectedAuthorization: string,
): Promise<string> {
  const rotate = () => rotateTokens(rejectedAuthorization);

  try {
    // The Web Locks API is missing on insecure (plain http) origins.
    return await (navigator.locks
      ? navigator.locks.request(REFRESH_LOCK_NAME, rotate)
      : rotate());
  } catch (error) {
    const apiError = normalizeApiError(error);
    // A timeout or server error says nothing about the session, so keep it.
    if (!apiError.isTransient) {
      tokenStorage.clearTokens();
      unauthorizedHandler?.();
    }
    throw apiError;
  }
}

/** Concurrent 401s within this tab share a single refresh. */
function refreshAccessToken(rejectedAuthorization: string): Promise<string> {
  refreshInFlight ??= rotateTokensExclusively(rejectedAuthorization).finally(
    () => {
      refreshInFlight = null;
    },
  );
  return refreshInFlight;
}

apiClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", toBearer(accessToken));
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetriableRequestConfig | undefined;
    const canRefresh =
      error.response?.status === 401 &&
      request !== undefined &&
      !request._retry &&
      !request._skipAuthRefresh &&
      tokenStorage.getRefreshToken() !== null;

    if (!canRefresh) throw normalizeApiError(error);

    const accessToken = await refreshAccessToken(
      String(request.headers.get("Authorization")),
    );
    request._retry = true;
    request.headers.set("Authorization", toBearer(accessToken));
    return apiClient(request);
  },
);
