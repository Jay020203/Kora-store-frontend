// #region Imports
import { getErrorMessage } from "~/shared/api";
import { APP_CONSTANTS } from "~/shared/constants/app.constants";
// #endregion

// #region Auth Function Service
export const authFunctionService = {
  getSafeRedirectPath(rawRedirect: string | null): string {
    if (!rawRedirect || !rawRedirect.startsWith("/")) return "/";
    return rawRedirect;
  },

  isDemoEmail(email: string): boolean {
    return email.trim().toLowerCase() === APP_CONSTANTS.DemoAccountEmail;
  },

  getPasswordStrength(password: string): {
    label: "Weak" | "Fair" | "Good" | "Strong";
    tone: "danger" | "warning" | "success";
  } {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { label: "Weak", tone: "danger" };
    if (score === 2) return { label: "Fair", tone: "warning" };
    if (score === 3) return { label: "Good", tone: "success" };
    return { label: "Strong", tone: "success" };
  },

  getAuthErrorMessage(error: unknown, fallback: string): string {
    return getErrorMessage(error, fallback);
  },
};
// #endregion
