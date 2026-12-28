// #region Imports
import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";

import { authApiService } from "./auth.api.service";
// #endregion

// #region Auth Query Hooks
export function useCurrentUserQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authApiService.getCurrentUser(),
    enabled,
    staleTime: APP_CONSTANTS.DefaultStaleTimeMs,
  });
}
// #endregion
