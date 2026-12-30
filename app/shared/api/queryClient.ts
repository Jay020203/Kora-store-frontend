// #region Imports
import { QueryClient } from "@tanstack/react-query";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { ApiError } from "./apiError";
// #endregion

// #region Query Client
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: APP_CONSTANTS.DefaultStaleTimeMs,
      gcTime: APP_CONSTANTS.DefaultGcTimeMs,
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => {
        // Client errors (validation, auth, missing, rate limit) will not fix themselves.
        if (error instanceof ApiError && error.isClientError) return false;
        return failureCount < APP_CONSTANTS.MaxQueryRetries;
      },
    },
    mutations: { retry: false },
  },
});
// #endregion
