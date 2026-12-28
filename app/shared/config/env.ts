const DEFAULT_API_BASE_URL = "http://localhost:4000/api/v1";

const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  DEFAULT_API_BASE_URL;

export const env = {
  apiBaseUrl: rawBaseUrl.replace(/\/+$/, ""),
  apiOrigin: new URL(rawBaseUrl).origin,
  isDev: import.meta.env.DEV,
} as const;

/**
 * Resolves origin-relative API image URLs (e.g. "/api/v1/products/1/image")
 * into absolute URLs pointing at the configured backend origin.
 */
export function resolveAssetUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }
  return `${env.apiOrigin}${path.startsWith("/") ? "" : "/"}${path}`;
}
