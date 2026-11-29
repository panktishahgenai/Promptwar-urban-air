/** Small in-memory cache with a size cap and expiry, to avoid repeat AI calls. */

/** A key-value store with expiry. */
export interface Cache<T> {
  get: (key: string) => T | undefined;
  set: (key: string, value: T) => void;
}

/** One stored value and the time it stops being valid. */
interface Entry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Creates a cache that evicts the least recently used entry once `maxEntries` is reached.
 *
 * @param maxEntries - Most entries kept.
 * @param ttlMs - How long an entry stays valid, in milliseconds.
 * @param now - Clock returning the current time in milliseconds; pass a fake in tests.
 * @returns The cache.
 */
export function createCache<T>(
  maxEntries: number,
  ttlMs: number,
  now: () => number = Date.now,
): Cache<T> {
  const entries = new Map<string, Entry<T>>();

  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      entries.delete(key);
      if (entry.expiresAt <= now()) return undefined;
      entries.set(key, entry); // re-insert so Map order tracks recent use
      return entry.value;
    },
    set(key, value) {
      entries.delete(key);
      if (entries.size >= maxEntries) {
        const oldest = entries.keys().next();
        if (!oldest.done) entries.delete(oldest.value);
      }
      entries.set(key, { value, expiresAt: now() + ttlMs });
    },
  };
}
