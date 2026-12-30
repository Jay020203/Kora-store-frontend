import axios from "axios";
import type { ApiErrorPayload } from "~/shared/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    details?: unknown;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
  }

  /** The request may succeed if repeated, and may even have succeeded already. */
  get isTransient(): boolean {
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}

/** Used only when the server sends an error code without a message. */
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

const STATUS_MESSAGES: Record<number, string> = {
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource could not be found.",
  429: "Too many requests. Please wait a moment and try again.",
};

function getFallbackMessage(status: number): string {
  if (status >= 500) return "Something went wrong on the server. Please try again.";
  return (
    STATUS_MESSAGES[status] ??
    "Request failed. Please check your input and try again."
  );
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const isTimeout =
      error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";

    if (!error.response) {
      return new ApiError({
        status: 0,
        code: isTimeout ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
        message: isTimeout
          ? "The server took too long to respond. Please try again."
          : "Unable to reach the server. Please check your connection and try again.",
      });
    }

    const status = error.response.status;
    const payload = error.response.data;
    const code = payload?.code || `HTTP_${status}`;

    return new ApiError({
      status,
      code,
      details: payload?.details,
      message:
        payload?.message || CODE_MESSAGES[code] || getFallbackMessage(status),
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
