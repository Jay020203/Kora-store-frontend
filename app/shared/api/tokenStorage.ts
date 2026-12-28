export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

const ACCESS_TOKEN_KEY = "bazaar_access_token";
const REFRESH_TOKEN_KEY = "bazaar_refresh_token";
const AUTH_SYNC_EVENT = "bazaar:auth-tokens-changed";

let memoryTokens: StoredTokens | null = null;

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitTokenChange(tokens: StoredTokens | null): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<StoredTokens | null>(AUTH_SYNC_EVENT, { detail: tokens }),
  );
}

export const tokenStorage = {
  getTokens(): StoredTokens | null {
    if (memoryTokens) return memoryTokens;
    if (!canUseStorage()) return null;

    try {
      const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
      const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
      if (accessToken && refreshToken) {
        memoryTokens = { accessToken, refreshToken };
        return memoryTokens;
      }
      return null;
    } catch {
      return null;
    }
  },

  getAccessToken(): string | null {
    return this.getTokens()?.accessToken ?? null;
  },

  getRefreshToken(): string | null {
    return this.getTokens()?.refreshToken ?? null;
  },

  setTokens(tokens: StoredTokens): void {
    memoryTokens = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
    if (canUseStorage()) {
      try {
        window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
        window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
      } catch {
        // Ignore storage quota/privacy mode errors; memory copy still works for the session.
      }
    }
    emitTokenChange(memoryTokens);
  },

  clearTokens(): void {
    memoryTokens = null;
    if (canUseStorage()) {
      try {
        window.localStorage.removeItem(ACCESS_TOKEN_KEY);
        window.localStorage.removeItem(REFRESH_TOKEN_KEY);
      } catch {
        // Ignore storage errors.
      }
    }
    emitTokenChange(null);
  },

  /**
   * Keeps authentication state synchronized across both this tab and other open tabs.
   */
  subscribe(listener: (tokens: StoredTokens | null) => void): () => void {
    if (typeof window === "undefined") return () => {};

    const handleCustom = (event: Event) => {
      listener((event as CustomEvent<StoredTokens | null>).detail);
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === ACCESS_TOKEN_KEY ||
        event.key === REFRESH_TOKEN_KEY ||
        event.key === null
      ) {
        memoryTokens = null;
        listener(this.getTokens());
      }
    };

    window.addEventListener(AUTH_SYNC_EVENT, handleCustom);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(AUTH_SYNC_EVENT, handleCustom);
      window.removeEventListener("storage", handleStorage);
    };
  },
};
