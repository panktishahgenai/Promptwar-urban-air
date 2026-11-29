/** Small in-memory cache with a size cap and expiry, to avoid repeat AI calls. */

export interface Cache<T> {
  get: (key: string) => T | undefined;
  set: (key: string, value: T) => void;
}

interface Entry<T> {
  value: T;
  expiresAt: number;
}

/** Evicts the least recently used entry once `maxEntries` is reached. */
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
