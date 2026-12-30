import { useEffect, useState } from "react";

const TICK_MS = 1000;

/**
 * Whole seconds left until a timestamp, or 0 once it has passed or when null.
 * Based on the clock because browsers slow down timers in background tabs.
 */
export function useSecondsUntil(deadlineMs: number | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadlineMs === null) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [deadlineMs]);

  if (deadlineMs === null) return 0;
  return Math.max(0, Math.ceil((deadlineMs - now) / TICK_MS));
}
