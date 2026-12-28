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
import type { LoginInput, RegisterInput, User } from "./auth.types";
// #endregion

// #region Types
interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}
// #endregion

// #region Context
const AuthContext = createContext<AuthContextValue | null>(null);
// #endregion

// #region Provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUserState] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSessionState = useCallback(() => {
    setUserState(null);
    qc.removeQueries({ queryKey: queryKeys.cart.all });
    qc.removeQueries({ queryKey: queryKeys.wishlist.all });
    qc.removeQueries({ queryKey: queryKeys.addresses.all });
    qc.removeQueries({ queryKey: queryKeys.orders.all });
    qc.removeQueries({ queryKey: queryKeys.auth.all });
  }, [qc]);

  // Register Axios interceptor unauthorized callback once.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSessionState();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSessionState]);

  // Hydrate authenticated session on initial mount / page refresh.
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const tokens = tokenStorage.getTokens();
      if (!tokens?.accessToken) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const currentUser = await authApiService.getCurrentUser();
        if (active) {
          setUserState(currentUser);
          qc.setQueryData(queryKeys.auth.me(), currentUser);
        }
      } catch {
        if (active && !tokenStorage.getAccessToken()) {
          clearSessionState();
        }
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [qc, clearSessionState]);

  // Sync login/logout across browser tabs.
  useEffect(() => {
    return tokenStorage.subscribe((tokens) => {
      if (!tokens) {
        clearSessionState();
      } else if (!user) {
        authApiService
          .getCurrentUser()
          .then((fetched) => {
            setUserState(fetched);
            qc.setQueryData(queryKeys.auth.me(), fetched);
          })
          .catch(() => {
            // Normal requests handle token refresh if needed.
          });
      }
    });
  }, [clearSessionState, qc, user]);

  const login = useCallback(
    async (input: LoginInput): Promise<User> => {
      const result = await authApiService.login(input);
      tokenStorage.setTokens({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
      setUserState(result.user);
      qc.setQueryData(queryKeys.auth.me(), result.user);
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.cart.all }),
        qc.invalidateQueries({ queryKey: queryKeys.wishlist.all }),
      ]);
      return result.user;
    },
    [qc],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<User> => {
      const result = await authApiService.register(input);
      tokenStorage.setTokens({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
      setUserState(result.user);
      qc.setQueryData(queryKeys.auth.me(), result.user);
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.cart.all }),
        qc.invalidateQueries({ queryKey: queryKeys.wishlist.all }),
      ]);
      return result.user;
    },
    [qc],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      if (tokenStorage.getAccessToken()) {
        await authApiService.logout();
      }
    } catch {
      // Clear local session even if server logout fails.
    } finally {
      tokenStorage.clearTokens();
      clearSessionState();
    }
  }, [clearSessionState]);

  const setUser = useCallback(
    (next: User) => {
      setUserState(next);
      qc.setQueryData(queryKeys.auth.me(), next);
    },
    [qc],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      register,
      logout,
      setUser,
    }),
    [user, isInitializing, login, register, logout, setUser],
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
