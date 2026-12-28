import type { Config } from "@react-router/dev/config";

export default {
  // SPA mode: keeps auth token handling, Axios refresh interceptors, and
  // TanStack Query cache purely client-side with zero hydration mismatches.
  ssr: false,
} satisfies Config;
