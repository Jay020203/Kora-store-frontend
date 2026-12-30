// #region Imports
import {
  APP_CONSTANTS,
  VALIDATION_CONSTANTS,
} from "~/shared/constants/app.constants";
// #endregion

// #region Auth Function Service
export const authFunctionService = {
  /** Allows only same-site paths; "//host" and "/\\host" would leave the site. */
  getSafeRedirectPath(rawRedirect: string | null): string {
    return rawRedirect && /^\/(?![\\/])/.test(rawRedirect) ? rawRedirect : "/";
  },

  getLoginPath(returnTo: string): string {
    return `/login?redirect=${encodeURIComponent(returnTo)}`;
  },

  isDemoEmail(email: string): boolean {
    return email.trim().toLowerCase() === APP_CONSTANTS.DemoAccountEmail;
  },

  getPasswordStrength(password: string): {
    label: "Weak" | "Fair" | "Good" | "Strong";
    tone: "danger" | "warning" | "success";
  } {
    let score = 0;
    if (password.length >= VALIDATION_CONSTANTS.PasswordMinLength) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { label: "Weak", tone: "danger" };
    if (score === 2) return { label: "Fair", tone: "warning" };
    if (score === 3) return { label: "Good", tone: "success" };
    return { label: "Strong", tone: "success" };
  },
};
// #endregion
