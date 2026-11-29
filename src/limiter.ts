/**
 * Sliding-window rate limiter kept in memory. On serverless hosts each warm instance
 * has its own counts, so this blunts bursts and abuse but is not a global quota.
 */

import { MAX_TRACKED_CALLERS } from './config';

/** Answers "may this key make a request now?" and records the attempt. */
export type RateLimiter = (key: string) => boolean;

/**
 * Drops the least recently seen keys once more than `MAX_TRACKED_CALLERS` are tracked.
 * Only the oldest go, so a flood of new keys cannot wipe everyone else's counts.
 *
 * @param hitsByKey - Request times per key, ordered from least to most recently seen.
 */
function evictOldest(hitsByKey: Map<string, number[]>): void {
  while (hitsByKey.size > MAX_TRACKED_CALLERS) {
    const oldest = hitsByKey.keys().next();
    if (oldest.done) return;
    hitsByKey.delete(oldest.value);
  }
}

/**
 * Creates a sliding-window limiter.
 *
 * @param maxRequests - Requests allowed per key within the window.
 * @param windowMs - Window length in milliseconds.
 * @param now - Clock returning the current time in milliseconds; pass a fake in tests.
 * @returns A function that returns true when the request may go ahead.
 */
export function createRateLimiter(
  maxRequests: number,
  windowMs: number,
  now: () => number = Date.now,
): RateLimiter {
  const hitsByKey = new Map<string, number[]>();

  return (key) => {
    const current = now();
    const recent = (hitsByKey.get(key) ?? []).filter((time) => current - time < windowMs);
    const isAllowed = recent.length < maxRequests;
    if (isAllowed) recent.push(current);
    hitsByKey.delete(key); // re-insert so the Map's order tracks recency
    hitsByKey.set(key, recent);
    evictOldest(hitsByKey);
    return isAllowed;
  };
}
