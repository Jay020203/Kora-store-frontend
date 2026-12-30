import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { authFunctionService, useAuth } from "~/features/auth";

import { ErrorState, PageLoader } from "./StateViews";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isInitializing, restoreError, retryRestore } = useAuth();
  const { pathname, search } = useLocation();

  if (isInitializing) {
    return <PageLoader label="Restoring your session..." />;
  }

  if (isAuthenticated) return children;

  if (restoreError) {
    return (
      <ErrorState
        title="Could not restore your session"
        error={restoreError}
        onRetry={() => void retryRestore()}
      />
    );
  }

  return (
    <Navigate to={authFunctionService.getLoginPath(`${pathname}${search}`)} replace />
  );
}
