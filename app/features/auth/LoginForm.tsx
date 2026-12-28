// #region Imports
import { Link } from "react-router";
import { LogIn } from "lucide-react";

import { APP_CONSTANTS } from "~/shared/constants/app.constants";
import { FormInput } from "~/shared/components/FormInput";

import { useLoginForm, type LoginFormProps } from "./useLoginForm";
// #endregion

// #region Component
export function LoginForm({ redirectTo }: LoginFormProps) {
  const {
    control,
    isSubmitting,
    isDemoEmail,
    serverError,
    fillDemo,
    handleSubmit,
  } = useLoginForm({ redirectTo });

  return (
    <section className="card auth-card">
      <div className="stack-sm mb-lg">
        <h1 className="auth-card__title">Welcome back</h1>
        <p className="muted-text">
          Sign in to access your cart, wishlist, saved addresses, and order history.
        </p>
      </div>

      {serverError && (
        <div className="alert alert--error mb-md" role="alert">
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-md" noValidate>
        <FormInput
          id="login-email"
          name="email"
          control={control}
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          hint={isDemoEmail ? "Using local demo account." : undefined}
        />

        <FormInput
          id="login-password"
          name="password"
          control={control}
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
        />

        <button
          type="submit"
          className="btn btn--primary btn--lg btn--block"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="spinner" aria-hidden="true" />
          ) : (
            <LogIn size={18} aria-hidden="true" />
          )}
          Sign in
        </button>
      </form>

      <div className="auth-demo-box">
        <strong>Demo credentials (local API)</strong>
        <span className="muted-text text-xs">
          {APP_CONSTANTS.DemoAccountEmail} / {APP_CONSTANTS.DemoAccountPassword}
        </span>
        <button type="button" className="btn btn--secondary btn--sm" onClick={fillDemo}>
          Autofill demo account
        </button>
      </div>

      <p className="muted-text auth-card__footer">
        New to Kora Store?{" "}
        <Link
          to={`/register${redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="link-brand"
        >
          Create an account
        </Link>
      </p>
    </section>
  );
}
// #endregion
