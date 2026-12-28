// #region Imports
import { Navigate, useSearchParams } from "react-router";

import { authFunctionService, useAuth } from "~/features/auth";
import { RegisterForm } from "~/features/auth/RegisterForm";

import type { Route } from "./+types/register";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "Create Account — Kora Store" }];
}
// #endregion

// #region Page Component
export default function RegisterPage() {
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
        <RegisterForm redirectTo={safeRedirect} />
      </div>
    </div>
  );
}
// #endregion
