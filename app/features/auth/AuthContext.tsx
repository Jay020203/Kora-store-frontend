// #region Imports
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import { queryKeys, setUnauthorizedHandler, tokenStorage } from "~/shared/api";

import { authApiService } from "./auth.api.service";
import type { AuthResult, LoginInput, RegisterInput, User } from "./auth.types";
// #endregion

// #region Types
interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  /** Set when a saved session exists but could not be verified (e.g. API unreachable). */
  restoreError: unknown;
  retryRestore: () => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}
// #endregion

// #region Constants
const USER_SCOPED_QUERY_KEYS = [
  queryKeys.cart.all,
  queryKeys.wishlist.all,
  queryKeys.addresses.all,
  queryKeys.orders.all,
];
// #endregion

// #region Context
const AuthContext = createContext<AuthContextValue | null>(null);
// #endregion

// #region Provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [restoreError, setRestoreError] = useState<unknown>(null);

  const clearSessionState = useCallback(() => {
    setUser(null);
    setRestoreError(null);
    for (const queryKey of USER_SCOPED_QUERY_KEYS) {
      queryClient.removeQueries({ queryKey });
    }
  }, [queryClient]);

  const restoreSession = useCallback(async (): Promise<void> => {
    if (tokenStorage.getTokens()) {
      setIsInitializing(true);
      setRestoreError(null);
      try {
        setUser(await authApiService.getCurrentUser());
      } catch (error) {
        // If the tokens are gone, the session has ended and there is nothing to retry.
        if (tokenStorage.getTokens()) setRestoreError(error);
      }
    }
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSessionState);
    return () => setUnauthorizedHandler(null);
  }, [clearSessionState]);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    return tokenStorage.subscribeToOtherTabs((tokens) => {
      if (!tokens) {
        clearSessionState();
      } else if (!user) {
        void restoreSession();
      }
    });
  }, [clearSessionState, restoreSession, user]);

  const startSession = useCallback((result: AuthResult) => {
    tokenStorage.setTokens({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    setRestoreError(null);
    setUser(result.user);
  }, []);

  const login = useCallback(
    async (input: LoginInput) => startSession(await authApiService.login(input)),
    [startSession],
  );

  const register = useCallback(
    async (input: RegisterInput) =>
      startSession(await authApiService.register(input)),
    [startSession],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      if (tokenStorage.getAccessToken()) await authApiService.logout();
    } catch {
      // The local session must end even if the server cannot be reached.
    } finally {
      tokenStorage.clearTokens();
      clearSessionState();
    }
  }, [clearSessionState]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isInitializing,
      restoreError,
      retryRestore: restoreSession,
      login,
      register,
      logout,
      setUser,
    }),
    [user, isInitializing, restoreError, restoreSession, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
// #endregion
