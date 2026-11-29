/**
 * Sliding-window rate limiter kept in memory. On serverless hosts each warm instance
 * has its own counts, so this blunts bursts and abuse but is not a global quota.
 */

/** Stops a flood of distinct keys from growing memory without bound. */
const MAX_TRACKED_KEYS = 5000;

export type RateLimiter = (key: string) => boolean;

/** Returns a function that answers "may this key make a request now?" and records it. */
export function createRateLimiter(
  maxRequests: number,
  windowMs: number,
  now: () => number = Date.now,
): RateLimiter {
  const hitsByKey = new Map<string, number[]>();

  return (key) => {
    const current = now();
    if (hitsByKey.size >= MAX_TRACKED_KEYS && !hitsByKey.has(key)) hitsByKey.clear();
    const recent = (hitsByKey.get(key) ?? []).filter((time) => current - time < windowMs);
    if (recent.length >= maxRequests) {
      hitsByKey.set(key, recent);
      return false;
    }
    hitsByKey.set(key, [...recent, current]);
    return true;
  };
}
