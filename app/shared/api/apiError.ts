import axios from "axios";
import type { ApiErrorPayload } from "~/shared/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    details?: unknown;
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
    this.isNetworkError = Boolean(params.isNetworkError);
    this.isTimeout = Boolean(params.isTimeout);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}

const CODE_MESSAGES: Record<string, string> = {
  COUPON_EXPIRED: "This coupon code has expired.",
  COUPON_INVALID: "This coupon code is not valid.",
  COUPON_MIN_SUBTOTAL: "Your cart subtotal does not meet the minimum for this coupon.",
  INSUFFICIENT_STOCK: "One or more items no longer have enough stock.",
  QUOTE_EXPIRED: "Your checkout quote expired. Please review a fresh quote.",
  QUOTE_STALE: "Prices, stock, or your cart changed. Please review a fresh quote.",
  INVALID_CREDENTIALS: "Invalid email or password. Please try again.",
  EMAIL_EXISTS: "An account with this email already exists.",
  ORDER_ALREADY_CANCELLED: "This order has already been cancelled.",
};

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const isTimeout = error.code === "ECONNABORTED";
    const hasResponse = Boolean(error.response);

    if (!hasResponse) {
      return new ApiError({
        status: 0,
        code: isTimeout ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
        message: isTimeout
          ? "The server took too long to respond. Please try again."
          : "Unable to reach the server. Please verify the API is running at localhost:4000.",
        isNetworkError: !isTimeout,
        isTimeout,
      });
    }

    const status = error.response?.status ?? 500;
    const payload = error.response?.data;
    const code = payload?.code || `HTTP_${status}`;
    const rawMessage = payload?.message || CODE_MESSAGES[code];

    const fallbackMessage =
      status === 429
        ? "Too many requests. Please wait a moment and try again."
        : status === 401
          ? "Your session has expired. Please sign in again."
          : status === 403
            ? "You do not have permission to perform this action."
            : status === 404
              ? "The requested resource could not be found."
              : status >= 500
                ? "Something went wrong on the server. Please try again."
                : "Request failed. Please check your input and try again.";

    return new ApiError({
      status,
      code,
      details: payload?.details,
      message: rawMessage || fallbackMessage,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: error.message || "An unexpected error occurred.",
    });
  }

  return new ApiError({
    status: 0,
    code: "UNKNOWN_ERROR",
    message: "An unexpected error occurred.",
  });
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/**
 * Extracts field-level validation messages when the backend returns details arrays/objects.
 */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.details) return {};

  const result: Record<string, string> = {};
  if (Array.isArray(error.details)) {
    for (const item of error.details) {
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const field =
          typeof record.field === "string"
            ? record.field
            : typeof record.path === "string"
              ? record.path
              : null;
        const msg =
          typeof record.message === "string" ? record.message : null;
        if (field && msg) {
          result[field] = msg;
        }
      }
    }
  } else if (typeof error.details === "object") {
    for (const [key, value] of Object.entries(error.details as Record<string, unknown>)) {
      if (typeof value === "string") {
        result[key] = value;
      } else if (Array.isArray(value) && typeof value[0] === "string") {
        result[key] = value[0];
      }
    }
  }
  return result;
}
