import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "~/features/auth/AuthContext";
import { PageLoader } from "./StateViews";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <PageLoader label="Restoring your session..." />;
  }

  if (!isAuthenticated) {
    const target = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(target)}`} replace />;
  }

  return <>{children}</>;
}
