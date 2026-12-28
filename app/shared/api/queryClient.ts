// #region Imports
import { QueryClient } from "@tanstack/react-query";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { ApiError } from "./apiError";
// #endregion

// #region Query Client Factory
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: APP_CONSTANTS.DefaultStaleTimeMs,
        gcTime: APP_CONSTANTS.DefaultGcTimeMs,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.isClientError) {
            // Never retry client errors (validation, auth, missing, conflict, rate limit).
            return false;
          }
          return failureCount < APP_CONSTANTS.MaxQueryRetries;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const queryClient = createQueryClient();
// #endregion
