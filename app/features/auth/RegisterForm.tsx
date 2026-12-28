// #region Imports
import { memo } from "react";
import { useWatch, type Control } from "react-hook-form";
import { Link } from "react-router";
import { UserPlus } from "lucide-react";

import { FormInput } from "~/shared/components/FormInput";

import { authFunctionService } from "./auth.function.service";
import { useRegisterForm, type RegisterFormProps } from "./useRegisterForm";
import type { RegisterFormValues } from "./auth.types";
// #endregion

// #region Sub-Components
const PasswordStrengthHint = memo(function PasswordStrengthHint({
  control,
}: {
  control: Control<RegisterFormValues>;
}) {
  const password = useWatch({ control, name: "password", defaultValue: "" });
  if (!password) return null;

  const { label, tone } = authFunctionService.getPasswordStrength(password);

  return (
    <span className={`field__hint strength-text strength-text--${tone}`}>
      Password strength: {label}
    </span>
  );
});
// #endregion

// #region Component
export function RegisterForm({ redirectTo }: RegisterFormProps) {
  const { control, isSubmitting, serverError, handleSubmit } = useRegisterForm({
    redirectTo,
  });

  return (
    <section className="card auth-card">
      <div className="stack-sm mb-lg">
        <h1 className="auth-card__title">Create account</h1>
        <p className="muted-text">
          Join Kora Store to save items, manage delivery addresses, and track orders.
        </p>
      </div>

      {serverError && (
        <div className="alert alert--error mb-md" role="alert">
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-md" noValidate>
        <FormInput
          id="reg-name"
          name="name"
          control={control}
          label="Full name *"
          autoComplete="name"
          placeholder="Priya Sharma"
        />

        <FormInput
          id="reg-email"
          name="email"
          control={control}
          label="Email address *"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />

        <FormInput
          id="reg-phone"
          name="phone"
          control={control}
          label="Phone number (optional)"
          type="tel"
          autoComplete="tel"
          placeholder="9999999999"
        />

        <div>
          <FormInput
            id="reg-password"
            name="password"
            control={control}
            label="Password *"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            hint="Use at least 8 characters with letters and numbers."
          />
          <PasswordStrengthHint control={control} />
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--lg btn--block"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="spinner" aria-hidden="true" />
          ) : (
            <UserPlus size={18} aria-hidden="true" />
          )}
          Create account
        </button>
      </form>

      <p className="muted-text auth-card__footer">
        Already have an account?{" "}
        <Link
          to={`/login${redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="link-brand"
        >
          Sign in
        </Link>
      </p>
    </section>
  );
}
// #endregion
