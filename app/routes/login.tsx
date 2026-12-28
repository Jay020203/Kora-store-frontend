// #region Imports
import { Navigate, useSearchParams } from "react-router";

import { authFunctionService, useAuth } from "~/features/auth";
import { LoginForm } from "~/features/auth/LoginForm";

import type { Route } from "./+types/login";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Sign in — Kora Store" }];
}
// #endregion

// #region Page Component
export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();

  const safeRedirect = authFunctionService.getSafeRedirectPath(
    searchParams.get("redirect"),
  );

  if (isAuthenticated) {
    return <Navigate to={safeRedirect} replace />;
  }

  return (
    <div className="container">
      <div className="auth-shell">
        <LoginForm redirectTo={safeRedirect} />
      </div>
    </div>
  );
}
// #endregion
