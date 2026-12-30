export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

// Changing these keys signs out every existing session.
const ACCESS_TOKEN_KEY = "bazaar_access_token";
const REFRESH_TOKEN_KEY = "bazaar_refresh_token";

let memoryTokens: StoredTokens | null = null;

function readPersistedTokens(): StoredTokens | null {
  if (typeof window === "undefined") return null;
  try {
    const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
    return accessToken && refreshToken ? { accessToken, refreshToken } : null;
  } catch {
    return null;
  }
}

export const tokenStorage = {
  getTokens(): StoredTokens | null {
    memoryTokens ??= readPersistedTokens();
    return memoryTokens;
  },

  getAccessToken(): string | null {
    return tokenStorage.getTokens()?.accessToken ?? null;
  },

  getRefreshToken(): string | null {
    return tokenStorage.getTokens()?.refreshToken ?? null;
  },

  /** Re-reads localStorage to pick up tokens another tab may have just rotated. */
  reload(): StoredTokens | null {
    memoryTokens = readPersistedTokens() ?? memoryTokens;
    return memoryTokens;
  },

  setTokens({ accessToken, refreshToken }: StoredTokens): void {
    memoryTokens = { accessToken, refreshToken };
    try {
      window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      // Written last: other tabs treat this key as the signal that the pair changed.
      window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch {
      // Storage is full or blocked; the in-memory copy still covers this page load.
    }
  },

  clearTokens(): void {
    memoryTokens = null;
    try {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {
      // Storage is blocked, so there is nothing persisted to remove.
    }
  },

  /** Notifies when another tab signs in, signs out or rotates the tokens. */
  subscribeToOtherTabs(
    listener: (tokens: StoredTokens | null) => void,
  ): () => void {
    const handleStorage = (event: StorageEvent) => {
      // A null key means the whole storage area was cleared.
      if (event.key !== REFRESH_TOKEN_KEY && event.key !== null) return;
      memoryTokens = readPersistedTokens();
      listener(memoryTokens);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  },
};
