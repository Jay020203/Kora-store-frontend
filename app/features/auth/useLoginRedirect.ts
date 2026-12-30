import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";

import { authFunctionService } from "./auth.function.service";

/** Sends a guest to sign in and brings them back to the current page afterwards. */
export function useLoginRedirect(): () => void {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  return useCallback(() => {
    navigate(authFunctionService.getLoginPath(`${pathname}${search}`));
  }, [navigate, pathname, search]);
}
