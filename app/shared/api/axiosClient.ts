import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { env } from "~/shared/config/env";
import type { ApiSuccess } from "~/shared/types/api";
import { ApiError, normalizeApiError } from "./apiError";
import { tokenStorage } from "./tokenStorage";

/**
 * Extended request config supporting custom interceptor control flags.
 */
export interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  /** Prevents infinite retry loops on 401 responses. */
  _retry?: boolean;
  /** Opts a request out of automatic JWT refresh handling (e.g. login/register). */
  _skipAuthRefresh?: boolean;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

type UnauthorizedHandler = () => void;

const AUTH_ENDPOINTS = ["/auth/login", "/auth/register", "/auth/refresh"];

let unauthorizedHandler: UnauthorizedHandler | null = null;
let isRefreshing = false;

interface PendingQueueItem {
  resolve: (token: string) => void;
  reject: (error: ApiError) => void;
}

let pendingQueue: PendingQueueItem[] = [];

/**
 * Registers a callback invoked when the session can no longer be refreshed.
 * Keeps React AuthContext decoupled from the low-level Axios transport layer.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

function drainQueue(error: ApiError | null, token: string | null): void {
  const queue = pendingQueue;
  pendingQueue = [];

  for (const item of queue) {
    if (error || !token) {
      item.reject(
        error ??
          new ApiError({
            status: 401,
            code: "SESSION_EXPIRED",
            message: "Your session has expired. Please sign in again.",
          }),
      );
    } else {
      item.resolve(token);
    }
  }
}

/**
 * Bare Axios instance used exclusively for token refresh calls.
 * Using a separate instance guarantees a 401 on /auth/refresh never recurses
 * back into the response interceptor.
 */
const refreshClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

async function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    throw new ApiError({
      status: 401,
      code: "NO_REFRESH_TOKEN",
      message: "Your session has expired. Please sign in again.",
    });
  }

  const response = await refreshClient.post<ApiSuccess<RefreshResponse>>(
    "/auth/refresh",
    { refreshToken },
  );

  const nextTokens = response.data?.data;
  if (!nextTokens?.accessToken || !nextTokens?.refreshToken) {
    throw new ApiError({
      status: 401,
      code: "INVALID_REFRESH_RESPONSE",
      message: "Unable to renew your session. Please sign in again.",
    });
  }

  // Persist rotated token pair immediately (backend invalidates the previous refresh token).
  tokenStorage.setTokens({
    accessToken: nextTokens.accessToken,
    refreshToken: nextTokens.refreshToken,
  });

  return nextTokens.accessToken;
}

/**
 * Primary Axios HTTP client used across all feature API modules.
 * Features:
 * 1. Injects Bearer JWT access token on every request.
 *    (Custom headers are restricted to backend CORS allowlist: Content-Type, Authorization, Idempotency-Key.)
 * 2. Performs single-flight refresh token rotation on 401 with queued replay.
 * 3. Normalizes every failure into a strongly typed ApiError.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ---------------------------------------------------------------------------
// Request Interceptor
// ---------------------------------------------------------------------------
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = tokenStorage.getAccessToken();
    if (accessToken && !config.headers.has("Authorization")) {
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return config;
  },
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);

// ---------------------------------------------------------------------------
// Response Interceptor (Single-Flight 401 Token Refresh + Error Normalization)
// ---------------------------------------------------------------------------
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    const shouldAttemptRefresh =
      status === 401 &&
      Boolean(originalConfig) &&
      !originalConfig?._retry &&
      !originalConfig?._skipAuthRefresh &&
      !isAuthEndpoint(originalConfig?.url) &&
      Boolean(tokenStorage.getRefreshToken());

    if (!shouldAttemptRefresh || !originalConfig) {
      return Promise.reject(normalizeApiError(error));
    }

    originalConfig._retry = true;

    // If a refresh is already in flight, queue this request until it resolves.
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((newAccessToken) => {
        originalConfig.headers.set("Authorization", `Bearer ${newAccessToken}`);
        return apiClient(originalConfig);
      });
    }

    isRefreshing = true;

    try {
      const newAccessToken = await refreshAccessToken();
      drainQueue(null, newAccessToken);
      originalConfig.headers.set("Authorization", `Bearer ${newAccessToken}`);
      return apiClient(originalConfig);
    } catch (refreshError) {
      const normalized = normalizeApiError(refreshError);
      drainQueue(normalized, null);
      tokenStorage.clearTokens();
      unauthorizedHandler?.();
      return Promise.reject(normalized);
    } finally {
      isRefreshing = false;
    }
  },
);

export { ApiError, normalizeApiError } from "./apiError";
